'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@painel/ui';
import { Button, Input, Badge, DotField, Emblem } from '@painel/ui';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (lockoutSeconds > 0) {
      timer = setInterval(() => {
        setLockoutSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    setLoading(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429) {
          const waitSecs = data.error?.details?.waitSeconds || 60;
          setLockoutSeconds(waitSecs);
          setErrorMessage(`Muitas tentativas sem sucesso. Acesso bloqueado temporariamente.`);
        } else {
          setErrorMessage(data.error?.message || 'Falha ao autenticar. Verifique seus dados.');
        }
        setLoading(false);
        return;
      }

      // Sucesso na autenticação
      router.push('/');
      router.refresh();
    } catch {
      setErrorMessage('Erro de comunicação com o servidor de autenticação.');
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        background: 'var(--bg-main)',
        padding: 'var(--pad-md)',
      }}
    >
      {/* Cena de fundo: Campo de pontos reativo com aura suave */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.45,
          pointerEvents: 'none',
        }}
      >
        <DotField spacing={28} />
      </div>

      {/* Caixa de login centralizada */}
      <div style={{ position: 'relative', width: '100%', maxWidth: '440px', zIndex: 10 }}>
        {/* Emblema animado de marca no topo do formulário */}
        <div
          style={{
            width: '84px',
            height: '84px',
            margin: '0 auto var(--pad-lg)',
            filter: 'drop-shadow(0 0 24px rgba(168, 85, 247, 0.4))',
          }}
        >
          <Emblem />
        </div>

        <Card glass glow>
          <CardHeader style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
              <Badge variant="accent">Autenticação Segura</Badge>
            </div>
            <CardTitle>Painel Sintetica A2A</CardTitle>
            <CardDescription>
              Acesso exclusivo para operação e auditoria da rede multi-agêntica.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {errorMessage ? (
              <div
                role="alert"
                style={{
                  background: 'var(--danger-a15)',
                  border: '1px solid var(--danger)',
                  color: '#fff',
                  borderRadius: 'var(--radius-md)',
                  padding: '10px 14px',
                  fontSize: 'var(--step--1)',
                  marginBottom: 'var(--pad-md)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span aria-hidden="true" style={{ color: 'var(--danger)', fontWeight: 'bold' }}>
                  ⚠
                </span>
                <span>
                  {errorMessage}
                  {lockoutSeconds > 0 ? ` (${lockoutSeconds}s restantes)` : ''}
                </span>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)' }}>
              <Input
                label="Identificador ou E-mail"
                placeholder="operador@sintetica.ai"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading || lockoutSeconds > 0}
                required
                autoFocus
              />

              <Input
                label="Senha de Acesso"
                placeholder="••••••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading || lockoutSeconds > 0}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                disabled={lockoutSeconds > 0 || !username.trim() || !password.trim()}
                style={{ width: '100%', marginTop: 'var(--pad-xs)' }}
              >
                {lockoutSeconds > 0
                  ? `Bloqueado (${lockoutSeconds}s)`
                  : 'Acessar centro de comando'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div style={{ textAlign: 'center', marginTop: 'var(--pad-lg)' }}>
          <span style={{ fontSize: 'var(--step--2)', color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>
            Sintetica Soluções Inteligentes • Sessão Criptografada
          </span>
        </div>
      </div>
    </div>
  );
}
