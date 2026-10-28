"""O comando run_colab_job do painel vira um job válido (somente biblioteca padrão)."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "vm"))
from comando_para_job import converter  # noqa: E402
from job_check import erros_do_job  # noqa: E402


class TestComandoParaJob(unittest.TestCase):
    def comando(self, **kw):
        payload = {"session_name": "assets-painel", "runtime": "gpu-t4", "script": "agentes/colab/receitas/converter_imagens.py",
                   "repo": "gabrielsilva-sintetica/sintetica", "ref": "feat/painel-x", "inputs": ["C:/dev/x/imagens.tar.gz"],
                   "log_path": "assets-painel"}
        payload.update(kw)
        return {"kind": "run_colab_job", "target": {"agent": "grok-bot-1"}, "payload": payload}

    def test_converte_e_valida(self):
        job = converter(self.comando())
        self.assertEqual(erros_do_job(job), [])
        self.assertEqual(job["repo"]["url"], "https://github.com/gabrielsilva-sintetica/sintetica.git")
        self.assertEqual(job["runtime"], {"gpu": "T4"})
        self.assertEqual(job["log"]["path"], "logs/colab/assets-painel")
        self.assertEqual(job["inputs"][0]["dest"], "/content/in/imagens.tar.gz")
        self.assertEqual(job["requested_by"], "grok-bot-1")

    def test_cpu_e_payload_cru(self):
        job = converter(self.comando(runtime="cpu")["payload"])
        self.assertEqual(job["runtime"], {})
        self.assertEqual(erros_do_job(job), [])

    def test_recusa_comando_errado_ou_incompleto(self):
        with self.assertRaises(ValueError):
            converter({"kind": "pause", "payload": {}})
        with self.assertRaises(ValueError):
            converter({"kind": "run_colab_job", "payload": {"session_name": "abc"}})


if __name__ == "__main__":
    unittest.main()
