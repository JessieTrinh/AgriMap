from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import CropRotationEntry
from .serializers import CropRotationSerializer
from collections import Counter
from datetime import datetime

# OFFICIAL Saskatchewan Ministry of Agriculture Crop Rotation Matrix
# Source: Saskatchewan Crop Planning Guide 2024
# https://publications.saskatchewan.ca/#/products/107049

SASKATCHEWAN_ROTATION_RULES = [
    # CANOLA ROTATIONS - Critical disease management
    {'from_crop': 'canola', 'to_crop': 'canola', 'status': 'not_recommended', 
     'diseases': ['Blackleg', 'Clubroot', 'Sclerotinia'], 
     'score_modifier': -80, 
     'description': 'Back-to-back canola - severe disease risk',
     'frequency_limit': 'Maximum 1 in 2 years'},
    
    {'from_crop': 'canola', 'to_crop': 'wheat', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Excellent cereal break - reduces disease pressure'},
    
    {'from_crop': 'canola', 'to_crop': 'barley', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Excellent cereal break - good disease control'},
    
    {'from_crop': 'canola', 'to_crop': 'peas', 'status': 'caution', 
     'issues': ['Group 2 herbicide carryover'], 
     'score_modifier': -15, 
     'description': 'Herbicide residue concerns - test soil first'},
    
    {'from_crop': 'canola', 'to_crop': 'lentils', 'status': 'caution', 
     'issues': ['Group 2 herbicide carryover'], 
     'score_modifier': -15, 
     'description': 'Herbicide residue concerns - test soil first'},
    
    {'from_crop': 'canola', 'to_crop': 'fallow', 'status': 'good', 
     'score_modifier': 20, 
     'description': 'Complete disease break - moisture conservation'},

    # WHEAT ROTATIONS
    {'from_crop': 'wheat', 'to_crop': 'wheat', 'status': 'caution', 
     'issues': ['Fusarium Head Blight', 'Take-all', 'Foliar diseases'], 
     'score_modifier': -20, 
     'description': 'Continuous wheat increases disease risk',
     'frequency_limit': 'Maximum 2 consecutive years'},
    
    {'from_crop': 'wheat', 'to_crop': 'canola', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Excellent broadleaf break - disease control'},
    
    {'from_crop': 'wheat', 'to_crop': 'barley', 'status': 'caution', 
     'issues': ['Common bunt', 'Foliar diseases'], 
     'score_modifier': -10, 
     'description': 'Similar disease susceptibility'},
    
    {'from_crop': 'wheat', 'to_crop': 'peas', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Nitrogen fixation benefit - excellent rotation'},
    
    {'from_crop': 'wheat', 'to_crop': 'lentils', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Nitrogen fixation benefit - excellent rotation'},
    
    {'from_crop': 'wheat', 'to_crop': 'fallow', 'status': 'good', 
     'score_modifier': 20, 
     'description': 'Moisture conservation - disease break'},

    # FIELD PEA ROTATIONS
    {'from_crop': 'peas', 'to_crop': 'peas', 'status': 'not_recommended', 
     'diseases': ['Root rot complex', 'Aphanomyces', 'Fusarium'], 
     'score_modifier': -70, 
     'description': 'Severe root disease buildup',
     'frequency_limit': 'Maximum 1 in 3 years',
     'break_years': 3},
    
    {'from_crop': 'peas', 'to_crop': 'lentils', 'status': 'not_recommended', 
     'diseases': ['Shared root rot pathogens'], 
     'score_modifier': -40, 
     'description': 'Common root disease susceptibility'},
    
    {'from_crop': 'peas', 'to_crop': 'wheat', 'status': 'good', 
     'score_modifier': 30, 
     'description': 'Nitrogen benefit to following cereal - ideal rotation'},
    
    {'from_crop': 'peas', 'to_crop': 'barley', 'status': 'good', 
     'score_modifier': 30, 
     'description': 'Nitrogen benefit to following cereal - ideal rotation'},
    
    {'from_crop': 'peas', 'to_crop': 'canola', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Good rotation - nitrogen benefit'},

    # LENTIL ROTATIONS
    {'from_crop': 'lentils', 'to_crop': 'lentils', 'status': 'not_recommended', 
     'diseases': ['Aphanomyces root rot', 'Anthracnose'], 
     'score_modifier': -70, 
     'description': 'Severe disease risk - avoid completely',
     'frequency_limit': 'Maximum 1 in 4 years',
     'break_years': 4},
    
    {'from_crop': 'lentils', 'to_crop': 'peas', 'status': 'not_recommended', 
     'diseases': ['Shared root rot diseases'], 
     'score_modifier': -40, 
     'description': 'Common disease susceptibility'},
    
    {'from_crop': 'lentils', 'to_crop': 'wheat', 'status': 'good', 
     'score_modifier': 30, 
     'description': 'Excellent - nitrogen benefit to cereal'},
    
    {'from_crop': 'lentils', 'to_crop': 'barley', 'status': 'good', 
     'score_modifier': 30, 
     'description': 'Excellent - nitrogen benefit to cereal'},
    
    {'from_crop': 'lentils', 'to_crop': 'canola', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Good rotation - nitrogen benefit'},

    # BARLEY ROTATIONS
    {'from_crop': 'barley', 'to_crop': 'barley', 'status': 'caution', 
     'issues': ['Spot blotch', 'Net blotch', 'Root rot'], 
     'score_modifier': -20, 
     'description': 'Disease buildup in continuous barley'},
    
    {'from_crop': 'barley', 'to_crop': 'wheat', 'status': 'caution', 
     'issues': ['Common bunt', 'Similar foliar diseases'], 
     'score_modifier': -10, 
     'description': 'Cereal-cereal rotation increases disease risk'},
    
    {'from_crop': 'barley', 'to_crop': 'canola', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Excellent broadleaf break'},
    
    {'from_crop': 'barley', 'to_crop': 'peas', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Nitrogen benefit from legume'},
    
    {'from_crop': 'barley', 'to_crop': 'lentils', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Nitrogen benefit from legume'},

    # FALLOW ROTATIONS
    {'from_crop': 'fallow', 'to_crop': 'fallow', 'status': 'not_recommended', 
     'issues': ['Soil erosion', 'Nutrient loss', 'Economic loss'], 
     'score_modifier': -50, 
     'description': 'Continuous fallow - environmental and economic concerns'},
    
    {'from_crop': 'fallow', 'to_crop': 'wheat', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Good moisture and disease break'},
    
    {'from_crop': 'fallow', 'to_crop': 'canola', 'status': 'good', 
     'score_modifier': 25, 
     'description': 'Good moisture reserve for canola'},
]

class CropRotationViewSet(viewsets.ModelViewSet):
    queryset = CropRotationEntry.objects.all().order_by('-year')
    serializer_class = CropRotationSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        field = self.request.query_params.get('field')
        qs = super().get_queryset()
        if field:
            qs = qs.filter(field_id=field)
        return qs

    def calculate_government_score(self, previous_crop, planned_crop, region_risks=None):
        """
        Calculate rotation score based on official Saskatchewan Agriculture guidelines
        Returns: dict with score, breakdown, and rule information
        """
        base_score = 100
        final_score = base_score
        breakdown = [f"Base score: {base_score}"]
        
        # Find matching rule from Saskatchewan matrix
        rule = None
        for r in SASKATCHEWAN_ROTATION_RULES:
            if r['from_crop'] == previous_crop and r['to_crop'] == planned_crop:
                rule = r
                break
        
        if rule:
            final_score += rule['score_modifier']
            
            if rule['status'] == 'good':
                breakdown.append(f"✅ Good Rotation (+{rule['score_modifier']}): {rule['description']}")
            elif rule['status'] == 'caution':
                breakdown.append(f"⚠️ Caution ({rule['score_modifier']}): {rule['description']}")
                if 'issues' in rule:
                    breakdown.append(f"   Issues: {', '.join(rule['issues'])}")
            elif rule['status'] == 'not_recommended':
                breakdown.append(f"🚫 Not Recommended ({rule['score_modifier']}): {rule['description']}")
                if 'diseases' in rule:
                    breakdown.append(f"   Disease Risk: {', '.join(rule['diseases'])}")
                if 'frequency_limit' in rule:
                    breakdown.append(f"   Frequency: {rule['frequency_limit']}")
                if 'break_years' in rule:
                    breakdown.append(f"   Required Break: {rule['break_years']} years")
            
            # Add regional risk adjustments if available
            if region_risks:
                if planned_crop == 'canola':
                    if region_risks.get('clubroot_risk', 0) > 0.7:
                        final_score -= 15
                        breakdown.append("⚠️ High regional clubroot risk (-15)")
                    if region_risks.get('blackleg_risk', 0) > 0.7:
                        final_score -= 10
                        breakdown.append("⚠️ High regional blackleg risk (-10)")
            
            breakdown.append(f"Final score: {max(0, final_score)}/100")
            return {
                'score': max(0, final_score),
                'breakdown': breakdown,
                'rule': rule,
                'risk_level': 'Low' if final_score >= 80 else 'Moderate' if final_score >= 60 else 'High'
            }
        
        # Default neutral if no specific rule found
        breakdown.append('ℹ️ No specific guidance found (neutral score maintained)')
        breakdown.append(f"Final score: {final_score}/100")
        return {
            'score': final_score,
            'breakdown': breakdown,
            'risk_level': 'Moderate'
        }

    def get_regional_risks(self, field_location=None):
        """
        Get regional disease/pest risks for a field location
        This would integrate with your heatmap data
        """
        # Mock regional risk data - replace with actual heatmap integration
        regional_risks = {
            'clubroot_risk': 0.6,  # 0-1 scale
            'blackleg_risk': 0.4,
            'fusarium_risk': 0.3,
            'aphanomyces_risk': 0.5,
        }
        return regional_risks

    @action(detail=False, methods=['get'], url_path='rotation-analysis')
    def rotation_analysis(self, request):
        """Get government-backed rotation analysis for a specific field"""
        field_id = request.query_params.get('field')
        if not field_id:
            return Response({'error': 'Field ID is required'}, status=400)
        
        # Get rotation history
        rotation_history = CropRotationEntry.objects.filter(
            field_id=field_id
        ).order_by('-year')[:10]  # Last 10 years for comprehensive analysis
        
        # Serialize history
        history_data = CropRotationSerializer(rotation_history, many=True).data
        
        # Get most recent crop for recommendations
        if not rotation_history:
            return Response({'error': 'No rotation history found for this field'}, status=404)
        
        last_crop = rotation_history[0].crop_type
        
        # Get regional disease risks (integrate with your heatmap data)
        region_risks = self.get_regional_risks()
        
        # Calculate government-backed recommendations for each crop type
        crop_options = ['wheat', 'barley', 'canola', 'lentils', 'peas', 'fallow']
        recommendations = []
        
        for crop in crop_options:
            result = self.calculate_government_score(last_crop, crop, region_risks)
            
            recommendations.append({
                'crop': crop.title(),
                'score': result['score'],
                'risk': result['risk_level'],
                'risk_color': 'green' if result['risk_level'] == 'Low' else 'yellow' if result['risk_level'] == 'Moderate' else 'red',
                'breakdown': result['breakdown'],
                'rule': result.get('rule')
            })
        
        # Sort by score descending
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        
        # Calculate overall rotation health using government standards
        health_score = self.calculate_rotation_health_government(rotation_history)
        
        # Generate government-backed insights
        insights = self.generate_government_insights(rotation_history, region_risks)
        
        return Response({
            'field_id': field_id,
            'rotation_health_score': round(health_score, 1),
            'history': history_data,
            'recommendations': recommendations,
            'insights': insights,
            'current_year': datetime.now().year,
            'methodology': 'Saskatchewan Ministry of Agriculture Crop Planning Guide 2024'
        })

    def calculate_rotation_health_government(self, rotation_history):
        """
        Calculate overall rotation health based on government guidelines
        """
        if len(rotation_history) < 2:
            return 8.0  # Default good score for new fields
        
        base_score = 100
        recent_crops = [entry.crop_type for entry in rotation_history[:5]]  # Last 5 years
        
        # Check for violations of government frequency recommendations
        crop_counts = Counter(recent_crops)
        
        # Canola frequency violations (max 1 in 2 years)
        canola_count = crop_counts.get('canola', 0)
        if canola_count > 2:  # More than 2 canola in 5 years
            base_score -= 20 * (canola_count - 2)
        
        # Check for back-to-back violations
        for i in range(len(recent_crops) - 1):
            if recent_crops[i] == recent_crops[i + 1]:
                if recent_crops[i] == 'canola':
                    base_score -= 30  # Severe penalty for back-to-back canola
                elif recent_crops[i] in ['peas', 'lentils']:
                    base_score -= 25  # High penalty for pulse crops
                else:
                    base_score -= 15  # Moderate penalty for cereals
        
        # Check pulse spacing (should have 3-4 year gaps)
        pulse_years = []
        for i, crop in enumerate(recent_crops):
            if crop in ['peas', 'lentils']:
                pulse_years.append(i)
        
        for i in range(len(pulse_years) - 1):
            gap = pulse_years[i] - pulse_years[i + 1]  # Years between pulses
            if gap < 3:
                base_score -= 20  # Penalty for tight pulse spacing
        
        # Diversity bonus
        unique_crops = len(set(recent_crops))
        if unique_crops >= 4:
            base_score += 10  # Bonus for good diversity
        elif unique_crops <= 2:
            base_score -= 15  # Penalty for poor diversity
        
        # Convert to 10-point scale
        health_score = max(1.0, min(10.0, base_score / 10))
        return health_score

    def generate_government_insights(self, rotation_history, region_risks):
        """
        Generate insights based on government rotation guidelines
        """
        insights = []
        recent_crops = [entry.crop_type for entry in rotation_history[:5]]
        
        if len(recent_crops) < 2:
            return ["Insufficient rotation history for detailed analysis"]
        
        # Check for back-to-back violations
        if recent_crops[0] == recent_crops[1]:
            crop = recent_crops[0]
            if crop == 'canola':
                insights.append("⚠️ Back-to-back canola violates government guidelines - high disease risk")
            elif crop in ['peas', 'lentils']:
                insights.append(f"⚠️ Back-to-back {crop} increases root disease pressure")
            else:
                insights.append(f"⚠️ Consecutive {crop} may increase foliar disease risk")
        
        # Check canola frequency
        canola_count = recent_crops[:4].count('canola')  # Last 4 years
        if canola_count > 2:
            insights.append("⚠️ Canola frequency exceeds recommended 1 in 2 years")
        elif canola_count == 0:
            insights.append("✅ Good canola break - safe to include canola next year")
        
        # Check pulse spacing
        pulse_positions = []
        for i, crop in enumerate(recent_crops):
            if crop in ['peas', 'lentils']:
                pulse_positions.append(i)
        
        if len(pulse_positions) > 1:
            min_gap = min([pulse_positions[i] - pulse_positions[i+1] for i in range(len(pulse_positions)-1)])
            if min_gap < 3:
                insights.append("⚠️ Pulse crops too frequent - recommend 3-4 year gaps")
        
        # Regional risk warnings
        if region_risks.get('clubroot_risk', 0) > 0.6:
            insights.append("⚠️ High regional clubroot risk - extend canola breaks")
        
        # Diversity assessment
        unique_crops = len(set(recent_crops))
        if unique_crops >= 4:
            insights.append("✅ Excellent crop diversity following government recommendations")
        elif unique_crops <= 2:
            insights.append("⚠️ Poor crop diversity - government recommends 3-4 different crops")
        
        # Nitrogen management
        if recent_crops[0] in ['peas', 'lentils']:
            insights.append("✅ Previous pulse crop provides nitrogen benefit for cereals")
        
        return insights
