"""Testes do validador do job: casos válidos e inválidos, e os jobs de exemplo (somente biblioteca padrão)."""
import json
import sys
import unittest
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent / "vm"))
from job_check import erros_do_job  # noqa: E402


class TestJobCheck(unittest.TestCase):
    def test_casos(self):
        for arq in sorted((AQUI / "casos").glob("*.json")):
            with self.subTest(arq.name):
                erros = erros_do_job(json.loads(arq.read_text(encoding="utf-8")))
                if arq.name.startswith("valido-"):
                    self.assertEqual(erros, [], arq.name)
                else:
                    self.assertTrue(erros, f"{arq.name} deveria ser inválido")

    def test_exemplos_de_job(self):
        exemplos = sorted((AQUI.parent / "jobs" / "exemplos").glob("*.job.json"))
        self.assertGreaterEqual(len(exemplos), 4)
        for arq in exemplos:
            with self.subTest(arq.name):
                self.assertEqual(erros_do_job(json.loads(arq.read_text(encoding="utf-8"))), [])


if __name__ == "__main__":
    unittest.main()
