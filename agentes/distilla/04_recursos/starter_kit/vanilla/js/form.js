/* form.js — validação nativa + mensagem acessível (role="status"). Troque o "envio" por fetch() ao seu backend. */
document.querySelectorAll('form[data-demo-form]').forEach(form => {
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) {                      // foca o 1º campo inválido (teclado/leitor de tela)
      form.reportValidity();
      return;
    }
    // TODO: await fetch('/api/contato', { method: 'POST', body: new FormData(form) })
    if (status) status.textContent = 'Mensagem enviada (demonstração). Responderemos em até 1 dia útil.';
    form.reset();
  });
});
