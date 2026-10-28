'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Agent, AiAccount } from './types';
import { INITIAL_AGENTS, INITIAL_AI_ACCOUNTS } from './fixtures';
import { useLiveStream } from '../../lib/use-live-stream';

export function useAgents() {
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [accounts, setAccounts] = useState<AiAccount[]>(INITIAL_AI_ACCOUNTS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  // Busca inicial via BFF
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [resAgents, resAccounts] = await Promise.all([
        fetch('/api/agents').catch(() => null),
        fetch('/api/accounts').catch(() => null),
      ]);

      if (resAgents && resAgents.ok) {
        const data = await resAgents.json();
        if (Array.isArray(data) && data.length > 0) {
          // Normaliza campos caso venham da api-client com camelCase
          setAgents((prev) =>
            data.map((item: any) => ({
              ...item,
              display_name: item.display_name || item.roleName || item.slug,
              last_seen_at: item.last_seen_at || item.lastSeenAt || new Date().toISOString(),
              progress_percent: item.progress_percent ?? item.progressPercent ?? 0,
              active_account: item.active_account || item.activeAccount || null,
              audit_verdict: item.audit_verdict || 'ok',
            }))
          );
        }
      }

      if (resAccounts && resAccounts.ok) {
        const data = await resAccounts.json();
        if (Array.isArray(data) && data.length > 0) {
          setAccounts(data);
        }
      }
    } catch {
      // Mantém fixtures iniciais se a API remota não estiver pronta
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Tempo real por useLiveStream (B2-2 e B2-3)
  useLiveStream({
    onEvent: (event) => {
      const payloadData = event.data as Record<string, any> | undefined;

      // 1. Reação ao evento account_limit_reached (Aceite B2-3)
      if (
        (event.type as string) === 'account_limit_reached' ||
        payloadData?.type === 'account_limit_reached' ||
        event.summary?.toLowerCase().includes('account_limit_reached') ||
        event.summary?.toLowerCase().includes('limite atingido')
      ) {
        const accountLabel =
          payloadData?.account ||
          payloadData?.account_label ||
          payloadData?.label ||
          (event.source && event.source.startsWith('claude-') ? event.source : 'claude-max-1');

        const resetsAt =
          payloadData?.limit_resets_at ||
          payloadData?.resets_at ||
          new Date(Date.now() + 1000 * 60 * 60 * 4).toISOString(); // padrão 4 horas

        setAccounts((prevAccounts) =>
          prevAccounts.map((acc) =>
            acc.label === accountLabel
              ? {
                  ...acc,
                  state: 'limit_reached',
                  limit_resets_at: resetsAt,
                  updated_at: new Date().toISOString(),
                }
              : acc
          )
        );
      }

      // 2. Reação ao evento progress e batimento de agente (Aceite B2-2)
      if (event.type === 'event' || event.type === 'agent' || event.type === 'run') {
        const progressData = payloadData?.progress || payloadData;
        const agentSlug =
          payloadData?.agent ||
          event.source ||
          payloadData?.reporter?.agent;

        if (agentSlug) {
          setAgents((prevAgents) =>
            prevAgents.map((ag) => {
              if (ag.slug === agentSlug || agentSlug.includes(ag.slug)) {
                const newPercent =
                  typeof progressData?.percent === 'number'
                    ? progressData.percent
                    : ag.progress_percent;

                const newStep =
                  typeof progressData?.current_step === 'string'
                    ? progressData.current_step
                    : ag.current_step;

                const newVerdict =
                  progressData?.audit?.verdict || ag.audit_verdict || 'ok';

                const newNotes =
                  progressData?.audit?.notes || ag.audit_notes;

                const newAccount =
                  progressData?.account || ag.active_account;

                return {
                  ...ag,
                  status: 'busy',
                  last_seen_at: new Date().toISOString(),
                  progress_percent: newPercent,
                  current_step: newStep,
                  audit_verdict: newVerdict,
                  audit_notes: newNotes,
                  active_account: newAccount,
                  updated_at: new Date().toISOString(),
                };
              }
              return ag;
            })
          );
        }
      }
    },
  });

  const selectedAgent = useMemo(() => {
    return agents.find((a) => a.id === selectedAgentId || a.slug === selectedAgentId) || null;
  }, [agents, selectedAgentId]);

  return {
    agents,
    accounts,
    loading,
    error,
    selectedAgentId,
    setSelectedAgentId,
    selectedAgent,
    reload: loadData,
  };
}
