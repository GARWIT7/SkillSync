
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from django.test import SimpleTestCase

from .dataset_validator import validate_dataset


class DatasetValidationTests(SimpleTestCase):

    def setUp(self):
        self.temp_dir = TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)

        self.dataset_path = (
            Path(self.temp_dir.name) / "test_skills.json"
        )

        self.valid_skill = {
            "name": "JavaScript",
            "canonical_name": "javascript",
            "category": "programming_language",
            "description": "JavaScript is a programming language.",
            "aliases": ["js"],
        }

    def write_dataset(self, data):
        self.dataset_path.write_text(
            json.dumps(data),
            encoding="utf-8",
        )

    def test_valid_dataset(self):
        self.write_dataset([self.valid_skill])

        result = validate_dataset(self.dataset_path)

        self.assertEqual(result["status"], "valid")
        self.assertEqual(result["total_skills"], 1)

    def test_empty_dataset(self):
        self.write_dataset([])

        with self.assertRaises(ValueError):
            validate_dataset(self.dataset_path)

    def test_missing_field(self):
        skill = self.valid_skill.copy()
        del skill["description"]

        self.write_dataset([skill])

        with self.assertRaises(ValueError):
            validate_dataset(self.dataset_path)

    def test_duplicate_canonical_name(self):
        self.write_dataset([
            self.valid_skill,
            self.valid_skill.copy(),
        ])

        with self.assertRaises(ValueError):
            validate_dataset(self.dataset_path)

    def test_duplicate_alias(self):
        second_skill = {
            **self.valid_skill,
            "name": "Java",
            "canonical_name": "java",
            "aliases": ["js"],
        }

        self.write_dataset([
            self.valid_skill,
            second_skill,
        ])

        with self.assertRaises(ValueError):
            validate_dataset(self.dataset_path)

    def test_empty_description(self):
        skill = {
            **self.valid_skill,
            "description": "",
        }

        self.write_dataset([skill])

        with self.assertRaises(ValueError):
            validate_dataset(self.dataset_path)

    def test_invalid_alias_type(self):
        skill = {
            **self.valid_skill,
            "aliases": "js",
        }

        self.write_dataset([skill])

        with self.assertRaises(ValueError):
            validate_dataset(self.dataset_path)
