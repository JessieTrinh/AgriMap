# Field Drawing Feature

## Overview
Farmers can now draw their field boundaries directly on the map and save them to the database. This feature integrates Mapbox GL Draw with the existing Django backend.

## Features

### Drawing Fields
1. **Access**: Navigate to `/map` page
2. **Authentication**: User must be logged in
3. **Draw Button**: Click "Draw Field" button in the top-right corner
4. **Drawing**: 
   - Click on the map to add vertices
   - Double-click to complete the polygon
   - Polygon appears in blue while drawing
5. **Naming**: Enter a field name (e.g., "North Field", "Quarter Section 12")
6. **Save**: Click "Save Field" to store in database
7. **Cancel**: Click "Cancel" or X to discard the drawing

### Viewing Fields
1. **Map Display**: Saved fields appear as green polygons on the map
2. **Field Info**: Click on a field to see:
   - Field name
   - Size in hectares (automatically calculated)
3. **Field List**: Navigate to `/fields` to see all your fields in a card layout

### Managing Fields
1. **Fields Page** (`/fields`):
   - View all your fields in a grid layout
   - See field name, size, creation date
   - Delete fields with confirmation
   - Navigate back to map to add more fields

## Technical Implementation

### Frontend Components

#### DiseaseMap.tsx
- **Mapbox GL Draw Integration**: Uses `@mapbox/mapbox-gl-draw` library
- **Drawing Controls**: Custom UI for starting/canceling drawing
- **Field Name Input**: Collects field name before saving
- **API Integration**: Saves polygon geometry to backend
- **Field Loading**: Displays user's existing fields as green polygons
- **Popup Info**: Shows field details when clicked

#### Fields Page
- **Authentication Check**: Redirects to login if not authenticated
- **Field List**: Fetches and displays all user fields
- **Delete Functionality**: Allows removing fields with confirmation
- **Navigation**: Links to map for adding new fields

### Backend API

#### Fields Endpoint (`/api/fields/`)
- **GET**: List all fields owned by current user (GeoJSON format)
- **POST**: Create new field with polygon geometry
- **DELETE**: Remove a specific field by ID
- **Authentication**: Required for create/delete operations
- **Ownership Filter**: Users can only see/modify their own fields

#### Field Model
```python
class Field(models.Model):
    owner = ForeignKey(User)
    name = CharField(max_length=200)
    polygon = PolygonField()  # PostGIS geometry
    created_at = DateTimeField(auto_now_add=True)
    
    def size_ha(self):
        # Calculates area in hectares using PostGIS
        return polygon.area / 10000.0
```

## User Flow

### First-Time User
1. Sign up / Log in
2. Navigate to Map page
3. Click "Draw Field"
4. Draw field boundary on map
5. Enter field name
6. Click "Save Field"
7. Field appears in green on map
8. Visit Fields page to see field card

### Returning User
1. Log in
2. Navigate to Map page
3. Existing fields load automatically (green polygons)
4. Click field to see details
5. Can draw additional fields
6. Visit Fields page to manage all fields

## Database Schema

### Fields Table
- `id`: Primary key
- `owner_id`: Foreign key to User
- `name`: Field name (varchar 200)
- `polygon`: PostGIS Polygon geometry
- `created_at`: Timestamp

### GeoJSON Response Format
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "id": 1,
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[lng, lat], ...]]
      },
      "properties": {
        "name": "North Field",
        "size_ha": 64.5,
        "created_at": "2025-11-29T10:30:00Z",
        "district_name": null,
        "soil_zone_name": null
      }
    }
  ]
}
```

## Styling

### Drawing Mode (Blue)
- Fill: `#3b82f6` (blue-500) at 20% opacity
- Stroke: `#3b82f6` at 3px width
- Vertices: Blue circles (6px radius)

### Saved Fields (Green)
- Fill: `#10b981` (green-500) at 30% opacity
- Stroke: `#10b981` at 2px width
- Hover: Cursor changes to pointer
- Click: Shows popup with field details

## API Endpoints

### Create Field
```bash
POST http://localhost:8000/api/fields/
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "North Field",
  "polygon": {
    "type": "Polygon",
    "coordinates": [[[lng, lat], [lng, lat], ...]]
  }
}
```

### List User Fields
```bash
GET http://localhost:8000/api/fields/
Authorization: Bearer <token>
```

### Delete Field
```bash
DELETE http://localhost:8000/api/fields/{id}/
Authorization: Bearer <token>
```

## Future Enhancements

1. **Edit Mode**: Allow editing existing field boundaries
2. **Crop Assignment**: Link fields to crop rotation plans
3. **District Lookup**: Auto-populate district_name using PostGIS spatial query
4. **Soil Zone Lookup**: Auto-populate soil_zone_name using spatial join
5. **Field Analytics**: Show NDVI trends, disease risk for each field
6. **Import/Export**: Support KML, GeoJSON, Shapefile import
7. **Multiple Polygons**: Support fields with holes or multiple sections
8. **Field Notes**: Add notes, images, observations per field
9. **Sharing**: Share fields with agronomists or consultants

## Testing

### Manual Testing Checklist
- [ ] User must be logged in to see Draw Field button
- [ ] Drawing polygon works correctly
- [ ] Field name is required before saving
- [ ] Save creates field in database
- [ ] Cancel clears drawing
- [ ] Saved fields appear as green polygons
- [ ] Click on field shows popup with correct info
- [ ] Fields page lists all user fields
- [ ] Delete confirmation works
- [ ] Only user's own fields are visible
- [ ] Size calculation is accurate

### Browser Support
- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile browsers: Touch-based drawing supported

## Dependencies

### Frontend
- `mapbox-gl`: ^2.13.0
- `@mapbox/mapbox-gl-draw`: ^1.4.3
- `next`: ^14.0.0
- `react`: ^18.2.0

### Backend
- `django`: ^5.2.8
- `djangorestframework`: ^3.16.1
- `djangorestframework-gis`: ^1.1
- `psycopg2-binary`: ^2.9.9
- PostGIS extension enabled

## Environment Variables

### Frontend (.env.local)
```
NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ1...
```

### Backend (.env)
```
GDAL_LIBRARY_PATH=/usr/lib/x86_64-linux-gnu/libgdal.so
GEOS_LIBRARY_PATH=/usr/lib/x86_64-linux-gnu/libgeos_c.so
```
