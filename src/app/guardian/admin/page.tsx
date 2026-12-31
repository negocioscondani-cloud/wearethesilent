'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import type { GuardianWaitlistLead } from '@/lib/guardian-waitlist-client';

const GUARDIAN_CONFIRMATION_SCRIPT = `/**
 * ROBOT DE CORREO DE CONFIRMACIÓN · EL PEQUEÑO GUARDIÁN DEL TESORO
 * Lee la colección separada "guardian_tesoro_waitlist" en Firestore y envía
 * automáticamente un correo de confirmación desde vivienne@wearethesilent.com
 * a cada persona nueva que se registre.
 */
const PROJECT_ID = 'mesaya-e9644';
const API_KEY = 'AIzaSyA7yo4QDODdnfneSDrfVXwHQv5ESCJdm7c';
const ALIAS_REMITENTE = 'vivienne@wearethesilent.com';
const NOMBRE_REMITENTE = 'Vivienne Wolski';

function enviarConfirmacionGuardianTesoro() {
  const url = 'https://firestore.googleapis.com/v1/projects/' + PROJECT_ID + '/databases/(default)/documents/guardian_tesoro_waitlist?pageSize=300&key=' + API_KEY;
  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return;

  const data = JSON.parse(res.getContentText());
  const docs = data.documents || [];
  const aliases = GmailApp.getAliases();
  const usarAlias = aliases.indexOf(ALIAS_REMITENTE) !== -1;

  for (let i = 0; i < docs.length; i++) {
    const doc = docs[i];
    const fields = doc.fields || {};
    const email = (fields.email && fields.email.stringValue || '').trim().toLowerCase();
    const nombre = (fields.name && fields.name.stringValue || 'cariño').trim();
    if (!email) continue;
    if (fields.confirmationEmailSent && fields.confirmationEmailSent.booleanValue === true) continue;

    const asunto = 'Tu lugar está reservado: El Pequeño Guardián del Tesoro';
    const textoPlano =
      'Hola, ' + nombre + '.\\n\\n' +
      '“Las fortunas no se heredan, cariño. Se heredan las costumbres.” — Vivienne\\n\\n' +
      'Te confirmamos que ya estás en la lista de espera oficial de El Pequeño Guardián del Tesoro, nuestra guía familiar ilustrada de 10 misiones semanales para niños de 6 a 12 años.\\n\\n' +
      'Apenas abramos el lanzamiento, serás de las primeras familias en recibir el aviso en este correo.\\n\\n' +
      'Con cariño,\\nVivienne Wolski\\n\\n' +
      '— Si ya no quieres recibir estos correos, responde con la palabra BAJA.';

    const htmlBody =
      '<div style="font-family:Georgia,serif;max-width:580px;margin:0 auto;background:#F7F1E6;color:#2B1D14;padding:36px 28px;border-radius:16px;border:1px solid #D8CBB8;line-height:1.7;">' +
        '<p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#6B1F2A;margin:0 0 14px;">Lista de Espera Confirmada · Libro Familiar Ilustrado</p>' +
        '<h1 style="font-size:24px;font-weight:normal;margin:0 0 16px;color:#2B1D14;">Hola, ' + nombre + '. Ya tienes tu lugar reservado.</h1>' +
        '<blockquote style="border-left:3px solid #6B1F2A;padding-left:14px;margin:18px 0;font-style:italic;font-size:16px;color:#2B1D14;">“Las fortunas no se heredan, cariño. Se heredan las costumbres.” — Vivienne</blockquote>' +
        '<p style="font-size:15px;color:#5C4A3E;">Te confirmamos tu registro en la lista prioritaria de <strong>El Pequeño Guardián del Tesoro</strong> (10 misiones semanales, 3 frascos mágicos, juegos en familia, el Árbol del Tesoro y materiales imprimibles).</p>' +
        '<p style="font-size:15px;color:#5C4A3E;">Apenas abramos el libro, te avisaremos por este mismo correo.</p>' +
        '<p style="font-size:16px;font-weight:bold;color:#6B1F2A;margin:22px 0 12px;">Vivienne Wolski</p>' +
        '<hr style="border:none;border-top:1px solid #D8CBB8;margin:18px 0;" />' +
        '<p style="font-size:12px;color:#8A7665;margin:0;">— Si ya no quieres recibir estos correos ni promociones, responde con la palabra BAJA.</p>' +
      '</div>';

    const opciones = { name: NOMBRE_REMITENTE, htmlBody: htmlBody };
    if (usarAlias) opciones.from = ALIAS_REMITENTE;

    GmailApp.sendEmail(email, asunto, textoPlano, opciones);

    fields.confirmationEmailSent = { booleanValue: true };
    UrlFetchApp.fetch('https://firestore.googleapis.com/v1/' + doc.name + '?key=' + API_KEY, {
      method: 'patch',
      contentType: 'application/json',
      payload: JSON.stringify({ fields: fields }),
      muteHttpExceptions: true
    });
  }
}`;

export default function GuardianAdminPage() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const [leads, setLeads] = useState<GuardianWaitlistLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedEmails, setCopiedEmails] = useState(false);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  useEffect(() => {
    fetch('/api/admin/session', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.authenticated) setIsUnlocked(true);
      })
      .catch(() => {})
      .finally(() => setCheckingSession(false));
  }, []);

  const loadLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/guardian-waitlist', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setLeads(Array.isArray(data?.leads) ? data.leads : []);
      } else if (res.status === 401) {
        setIsUnlocked(false);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isUnlocked) loadLeads();
  }, [isUnlocked]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.authenticated) {
        setIsUnlocked(true);
        setPasswordInput('');
      } else {
        setAuthError(data?.error || 'Contraseña incorrecta.');
      }
    } catch {
      setAuthError('No se pudo verificar la contraseña.');
    }
  };

  const handleLogout = async () => {
    setIsUnlocked(false);
    setLeads([]);
    await fetch('/api/admin/session', { method: 'DELETE' }).catch(() => {});
  };

  const filteredLeads = useMemo(() => {
    if (!searchQuery.trim()) return leads;
    const q = searchQuery.toLowerCase().trim();
    return leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.childAgeRange.toLowerCase().includes(q)
    );
  }, [leads, searchQuery]);

  const handleCopyEmails = async () => {
    if (!filteredLeads.length) return;
    await navigator.clipboard.writeText(filteredLeads.map((l) => l.email).join(', '));
    setCopiedEmails(true);
    setTimeout(() => setCopiedEmails(false), 2000);
  };

  const handleExportCsv = () => {
    if (!filteredLeads.length) return;
    const header = [
      'Nombre',
      'Correo Electronico',
      'Edad Buscada',
      'Consentimiento Publicidad',
      'Confirmacion Enviada',
      'Fecha ISO',
    ];
    const rows = filteredLeads.map((l) => [
      `"${l.name.replace(/"/g, '""')}"`,
      `"${l.email.replace(/"/g, '""')}"`,
      `"${l.childAgeRange.replace(/"/g, '""')}"`,
      `"${l.marketingConsentAccepted ? 'Si' : 'No'}"`,
      `"${l.confirmationEmailSent ? 'Si' : 'Pendiente'}"`,
      `"${l.createdAtIso}"`,
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `guardian-tesoro-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (checkingSession) return <div className="min-h-screen bg-[#F7F1E6]" />;

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-[#F7F1E6] text-[#2B1D14] flex flex-col justify-between font-body">
        <header className="w-full px-6 md:px-12 py-5 border-b border-[#D8CBB8]/80 flex items-center justify-between">
          <Link
            href="/guardian"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.18em] text-[#6B1F2A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a /guardian</span>
          </Link>
          <span className="font-headline text-lg">El Pequeño Guardián del Tesoro</span>
        </header>

        <main className="flex-1 flex items-center justify-center px-5 py-12">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-md p-8 rounded-2xl bg-[#FAF5EC] border border-[#B08D57]/60 shadow-lg space-y-5"
          >
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#6B1F2A]/10 text-[#6B1F2A] flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="font-headline text-2xl">Admin · Guardián del Tesoro</h1>
              <p className="text-xs text-[#5C4A3E]">
                Colección separada en Firestore: <code>guardian_tesoro_waitlist</code>
              </p>
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoFocus
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Contraseña privada..."
                className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm focus:outline-none focus:border-[#6B1F2A]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A7665] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {authError && (
              <p className="text-xs text-[#6B1F2A] text-center bg-[#6B1F2A]/10 py-2 rounded-lg">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.2em] cursor-pointer"
            >
              Entrar al Panel
            </button>
          </form>
        </main>

        <footer className="py-5 text-center text-[10px] font-mono uppercase tracking-[0.22em] text-[#8A7665]">
          Acceso Privado · No indexado en Google
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F1E6] text-[#2B1D14] flex flex-col font-body">
      <header className="w-full px-6 md:px-12 py-5 border-b border-[#D8CBB8]/80 flex flex-wrap items-center justify-between gap-4 bg-[#F7F1E6]/95 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link
            href="/guardian"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.18em] text-[#6B1F2A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>/guardian</span>
          </Link>
          <span className="text-[#D8CBB8]">|</span>
          <BookOpen className="w-4 h-4 text-[#6B1F2A]" />
          <span className="font-headline text-lg sm:text-xl">
            Admin · El Pequeño Guardián del Tesoro
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadLeads}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D8CBB8] bg-[#FAF5EC] text-xs font-mono uppercase cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D8CBB8] bg-[#FAF5EC] text-xs font-mono uppercase text-[#6B1F2A] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-10 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6B1F2A]/10 text-[#6B1F2A] text-[10px] font-mono uppercase tracking-[0.2em]">
              <Users className="w-3.5 h-3.5" />
              <span>Colección separada: guardian_tesoro_waitlist</span>
            </div>
            <h1 className="font-headline text-3xl sm:text-4xl">
              Lista de Espera del Libro ({filteredLeads.length})
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowScriptModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#6B1F2A] bg-[#6B1F2A]/10 hover:bg-[#6B1F2A] text-[#6B1F2A] hover:text-[#F7F1E6] text-xs font-mono uppercase tracking-wider transition cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Robot Correo Confirmación</span>
            </button>
            <button
              type="button"
              onClick={handleCopyEmails}
              disabled={!filteredLeads.length}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D8CBB8] bg-[#FAF5EC] text-xs font-mono uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              {copiedEmails ? <Check className="w-3.5 h-3.5 text-[#6B1F2A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedEmails ? '¡Copiados!' : 'Copiar correos'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!filteredLeads.length}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-xs font-mono uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar CSV</span>
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#8A7665] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, correo o edad..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#D8CBB8] text-sm focus:outline-none focus:border-[#6B1F2A]"
          />
        </div>

        <div className="rounded-2xl bg-[#FAF5EC] border border-[#B08D57]/60 overflow-hidden shadow-sm">
          {filteredLeads.length === 0 ? (
            <p className="p-12 text-center text-xs font-mono text-[#8A7665]">
              Aún no hay registros en guardian_tesoro_waitlist.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#D8CBB8] bg-[#F7F1E6]/70 text-[10px] font-mono uppercase tracking-wider text-[#8A7665]">
                    <th className="py-3.5 pl-6 pr-3">#</th>
                    <th className="py-3.5 px-4">Nombre</th>
                    <th className="py-3.5 px-4">Correo</th>
                    <th className="py-3.5 px-4">Edad</th>
                    <th className="py-3.5 px-4">Publicidad / Datos</th>
                    <th className="py-3.5 px-4">Confirmación</th>
                    <th className="py-3.5 pl-4 pr-6">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8CBB8]/60">
                  {filteredLeads.map((lead, idx) => (
                    <tr key={lead.id}>
                      <td className="py-3.5 pl-6 pr-3 font-mono text-xs text-[#8A7665]">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-medium">{lead.name}</td>
                      <td className="py-3.5 px-4 font-mono text-[#6B1F2A]">{lead.email}</td>
                      <td className="py-3.5 px-4 text-xs text-[#5C4A3E]">{lead.childAgeRange}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-mono uppercase">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Autorizado</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono text-[#5C4A3E]">
                        {lead.confirmationEmailSent ? 'Enviado' : 'Pendiente'}
                      </td>
                      <td className="py-3.5 pl-4 pr-6 font-mono text-xs text-[#8A7665]">
                        {lead.createdAtIso ? lead.createdAtIso.slice(0, 16).replace('T', ' ') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {showScriptModal && (
        <div
          onClick={() => setShowScriptModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full rounded-3xl bg-[#FAF5EC] border-2 border-[#B08D57] p-6 sm:p-8 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-2xl">
                Robot de Correo de Confirmación (Google Apps Script)
              </h3>
              <button
                type="button"
                onClick={() => setShowScriptModal(false)}
                className="text-xs font-mono text-[#8A7665] cursor-pointer"
              >
                Cerrar ✕
              </button>
            </div>
            <p className="text-xs text-[#5C4A3E]">
              Pega esta función en tu Google Apps Script (<code>script.google.com</code>) y agrégale un activador por tiempo (ej. Cada hora) para enviar el correo de confirmación automático desde <code>vivienne@wearethesilent.com</code>.
            </p>
            <pre className="p-4 rounded-xl bg-[#2B1D14] text-[#F7F1E6] text-[11px] font-mono overflow-x-auto max-h-64">
              {GUARDIAN_CONFIRMATION_SCRIPT}
            </pre>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(GUARDIAN_CONFIRMATION_SCRIPT);
                setCopiedScript(true);
                setTimeout(() => setCopiedScript(false), 2000);
              }}
              className="w-full py-3.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-xs font-mono uppercase tracking-wider cursor-pointer"
            >
              {copiedScript ? '¡Código Copiado!' : 'Copiar Código del Robot'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
