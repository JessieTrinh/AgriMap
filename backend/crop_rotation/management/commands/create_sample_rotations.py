from django.core.management.base import BaseCommand
from fields.models import Field
from crop_rotation.models import CropRotationEntry
import random

class Command(BaseCommand):
    help = 'Create sample crop rotation data for testing'

    def handle(self, *args, **options):
        # Get or create sample fields
        field, created = Field.objects.get_or_create(
            name="Sample Field 1",
            defaults={
                'area': 160.0,
                'coordinates': '{"type": "Polygon", "coordinates": [[[-106.5, 52.1], [-106.4, 52.1], [-106.4, 52.2], [-106.5, 52.2], [-106.5, 52.1]]]}',
                'soil_type': 'black'
            }
        )

        field2, created2 = Field.objects.get_or_create(
            name="Sample Field 2", 
            defaults={
                'area': 240.0,
                'coordinates': '{"type": "Polygon", "coordinates": [[[-106.3, 52.0], [-106.2, 52.0], [-106.2, 52.1], [-106.3, 52.1], [-106.3, 52.0]]]}',
                'soil_type': 'brown'
            }
        )

        # Sample rotation data for Field 1 (good rotation)
        rotations_field1 = [
            (2025, 'wheat'),
            (2024, 'canola'),
            (2023, 'lentils'),
            (2022, 'barley'),
            (2021, 'canola'),
        ]

        # Sample rotation data for Field 2 (tight rotation - needs improvement)
        rotations_field2 = [
            (2025, 'canola'),
            (2024, 'canola'),  # Back-to-back canola - bad!
            (2023, 'wheat'),
            (2022, 'canola'),
            (2021, 'wheat'),
        ]

        # Clear existing data
        CropRotationEntry.objects.filter(field__in=[field, field2]).delete()

        # Create rotation entries
        for year, crop in rotations_field1:
            CropRotationEntry.objects.create(
                field=field,
                year=year,
                crop_type=crop
            )

        for year, crop in rotations_field2:
            CropRotationEntry.objects.create(
                field=field2,
                year=year,
                crop_type=crop
            )

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully created sample rotation data for {field.name} and {field2.name}'
            )
        )
