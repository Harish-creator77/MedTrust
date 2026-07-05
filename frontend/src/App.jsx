import React, { useState, useEffect, useRef } from 'react';
import {
  ThemeProvider, createTheme, CssBaseline,
  Box, Typography, AppBar, Toolbar, Chip, Button, IconButton,
  Paper, Card, CardContent, Divider, Stack, Grid,
  TextField, Select, MenuItem, FormControl, InputLabel,
  CircularProgress, Skeleton, Alert, Snackbar,
  Avatar, Badge, Tooltip, LinearProgress,
} from '@mui/material';

import ShieldIcon from '@mui/icons-material/Shield';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import QrCodeIcon from '@mui/icons-material/QrCode';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import LogoutIcon from '@mui/icons-material/Logout';
import RefreshIcon from '@mui/icons-material/Refresh';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import EmergencyIcon from '@mui/icons-material/Emergency';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import FilterListIcon from '@mui/icons-material/FilterList';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import MedicationIcon from '@mui/icons-material/Medication';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import PersonIcon from '@mui/icons-material/Person';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';

// ─── Theme ────────────────────────────────────────────────
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary:   { main: '#1976d2', light: '#42a5f5', dark: '#1565c0' },
    secondary: { main: '#10b981', light: '#34d399', dark: '#059669' },
    error:     { main: '#ef4444' },
    warning:   { main: '#f59e0b' },
    info:      { main: '#8b5cf6' },
    background:{ default: '#080c14', paper: '#0f1623' },
    text:      { primary: '#f1f5f9', secondary: '#94a3b8' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", system-ui, sans-serif',
    h4: { fontWeight: 800, letterSpacing: '-0.5px' },
    h5: { fontWeight: 700, letterSpacing: '-0.3px' },
    h6: { fontWeight: 700 },
    subtitle2: { fontWeight: 600, letterSpacing: '0.4px' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { border: '1px solid rgba(255,255,255,0.07)', background: '#0f1623' },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
          fontSize: '0.8125rem',
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small', variant: 'outlined', fullWidth: true },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& fieldset': { borderColor: 'rgba(255,255,255,0.10)' },
            '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.22)' },
          },
        },
      },
    },
    MuiSelect: {
      defaultProps: { size: 'small', variant: 'outlined', fullWidth: true },
    },
    MuiInputLabel: {
      styleOverrides: { root: { fontSize: '0.75rem', fontWeight: 600 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600, fontSize: '0.7rem' } },
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: 'rgba(255,255,255,0.07)' } },
    },
  },
});


const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'https://med-trust-8t75.vercel.app'

function formatTime(s) {
  if (!s) return '0:00';
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

// ─── Small helper components ─────────────────────────────
const LiveDot = ({ color = 'secondary' }) => (
  <FiberManualRecordIcon
    color={color}
    sx={{ fontSize: 10, animation: 'pulse 1.6s infinite', '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } } }}
  />
);

const SectionLabel = ({ children }) => (
  <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: 'text.secondary', display: 'block', mb: 0.5 }}>
    {children}
  </Typography>
);

// ═══════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════
export default function App() {
  // ── State ──────────────────────────────────────────────
  const [patients, setPatients]           = useState([]);
  const [auditLogs, setAuditLogs]         = useState([]);
  const [toasts, setToasts]               = useState([]);

  const [patientUser, setPatientUser]     = useState(null);
  const [patientPin, setPatientPin]       = useState('');
  const [patientLoginId, setPatientLoginId] = useState('PATIENT123');
  const [patientAuthError, setPatientAuthError] = useState('');

  const [doctorUser, setDoctorUser]       = useState(null);
  const [doctorUsername, setDoctorUsername] = useState('dr_connor');
  const [doctorPin, setDoctorPin]         = useState('');
  const [doctorHospital, setDoctorHospital] = useState('HOSPITAL_B');
  const [doctorAuthError, setDoctorAuthError] = useState('');

  const [targetHospital, setTargetHospital] = useState('HOSPITAL_B');
  const [generatedToken, setGeneratedToken] = useState(null);
  const [activeConsents, setActiveConsents] = useState([]);
  const [isGenerating, setIsGenerating]   = useState(false);

  const [uploadDiagnosis, setUploadDiagnosis] = useState('');
  const [uploadMeds, setUploadMeds]       = useState('');
  const [uploadAllergies, setUploadAllergies] = useState('');
  const [uploadFile, setUploadFile]       = useState('');
  const [isUploading, setIsUploading]     = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const [notchActivity, setNotchActivity] = useState('idle');
  const [tokenTimeLeft, setTokenTimeLeft] = useState(null);

  const [searchPatientId, setSearchPatientId] = useState('PATIENT123');
  const [authTokenInput, setAuthTokenInput]   = useState('');
  const [breakGlassReason, setBreakGlassReason] = useState('Trauma bay - Patient unresponsive');

  const [records, setRecords]             = useState([]);
  const [errorMsg, setErrorMsg]           = useState('');
  const [successMsg, setSuccessMsg]       = useState('');
  const [isAccessing, setIsAccessing]     = useState(false);
  const [isBreakingGlass, setIsBreakingGlass] = useState(false);
  const [criticalPatientInfo, setCriticalPatientInfo] = useState(null);
  const [isEmergencyMode, setIsEmergencyMode] = useState(false);
  const [timelineFilter, setTimelineFilter] = useState('ALL');

  const prevLogsCountRef = useRef(0);

  // ── Effects ────────────────────────────────────────────
  useEffect(() => {
    fetchPatients();
    pollAuditLogs();
    const interval = setInterval(() => { pollActiveConsents(); pollAuditLogs(); }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (patientUser) { pollActiveConsents(); setSearchPatientId(patientUser._id); }
    else setActiveConsents([]);
  }, [patientUser]);

  useEffect(() => {
    if (!generatedToken) { setTokenTimeLeft(null); return; }
    setTokenTimeLeft(900);
    const countdown = setInterval(() => {
      setTokenTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(countdown);
          setGeneratedToken(null); setAuthTokenInput('');
          addToast('Access token expired', 'warning');
          pollActiveConsents(); return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(countdown);
  }, [generatedToken]);

  // ── Toast helper ────────────────────────────────────────
  const addToast = (message, severity = 'success') => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts(prev => [...prev, { id, message, severity }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  // ── API helpers ────────────────────────────────────────
  const fetchPatients = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/patients`);
      if (res.ok) { const d = await res.json(); if (Array.isArray(d)) setPatients(d); }
    } catch {}
  };

  const pollActiveConsents = async () => {
    if (!patientUser) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/consent/active?patientId=${patientUser._id}`);
      if (res.ok) { const d = await res.json(); if (Array.isArray(d)) setActiveConsents(d); }
    } catch {}
  };

  const pollAuditLogs = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/audit-logs`);
      if (res.ok) {
        const d = await res.json();
        if (Array.isArray(d)) {
          if (d.length > prevLogsCountRef.current && prevLogsCountRef.current > 0) {
            const n = d[0];
            if (n && n.action !== 'SYSTEM_START') addToast(`[${n.action}] logged`, 'info');
          }
          setAuditLogs(d);
          prevLogsCountRef.current = d.length;
        }
      }
    } catch {}
  };

  // ── Auth handlers ──────────────────────────────────────
  const handlePatientLogin = async (e) => {
    e.preventDefault(); setPatientAuthError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login-patient`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: patientLoginId, pin: patientPin }),
      });
      const d = await res.json();
      if (res.ok) { setPatientUser(d.patient); setPatientPin(''); addToast(`Welcome, ${d.patient.name}!`, 'success'); }
      else { setPatientAuthError(d.error || 'Authentication failed'); }
    } catch { setPatientAuthError('Connection error'); }
  };

  const handleDoctorLogin = async (e) => {
    e.preventDefault(); setDoctorAuthError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login-doctor`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorUsername, pin: doctorPin, hospitalId: doctorHospital }),
      });
      const d = await res.json();
      if (res.ok) { setDoctorUser(d.doctor); setDoctorPin(''); addToast(`Session active: ${d.doctor.name}`, 'success'); }
      else { setDoctorAuthError(d.error || 'Authentication failed'); }
    } catch { setDoctorAuthError('Connection error'); }
  };

  const handleDemoPatientLogin = async () => {
    setPatientAuthError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login-patient`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: 'PATIENT123', pin: '1234' }),
      });
      const d = await res.json();
      if (res.ok) { setPatientUser(d.patient); setPatientPin(''); addToast(`Welcome, ${d.patient.name}!`, 'success'); }
      else { setPatientAuthError(d.error || 'Authentication failed'); }
    } catch { setPatientAuthError('Connection error'); }
  };

  const handleDemoDoctorLogin = async () => {
    setDoctorAuthError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login-doctor`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorUsername: 'dr_connor', pin: '5678', hospitalId: 'HOSPITAL_A' }),
      });
      const d = await res.json();
      if (res.ok) { setDoctorUser(d.doctor); setDoctorPin(''); addToast(`Session active: ${d.doctor.name}`, 'success'); }
      else { setDoctorAuthError(d.error || 'Authentication failed'); }
    } catch { setDoctorAuthError('Connection error'); }
  };

  const handlePatientLogout = () => {
    setPatientUser(null); setGeneratedToken(null); setActiveConsents([]);
    setUploadDiagnosis(''); setUploadMeds(''); setUploadAllergies(''); setUploadFile(''); setUploadSuccess(false);
    addToast('Wallet session ended', 'info');
  };

  const handleDoctorLogout = () => {
    setDoctorUser(null); setRecords([]); setSuccessMsg(''); setErrorMsg('');
    setIsEmergencyMode(false); setCriticalPatientInfo(null); setAuthTokenInput('');
    addToast('Clinician session ended', 'info');
  };

  // ── Consent handlers ───────────────────────────────────
  const handleGenerateConsent = async () => {
    if (!patientUser) return;
    setIsGenerating(true); setNotchActivity('syncing');
    await new Promise(r => setTimeout(r, 800));
    try {
      const res = await fetch(`${BACKEND_URL}/api/consent/generate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: patientUser._id, allowedHospitalId: targetHospital }),
      });
      const d = await res.json();
      if (res.ok) {
        setGeneratedToken(d); setAuthTokenInput(d._id); setSearchPatientId(patientUser._id);
        pollActiveConsents(); pollAuditLogs(); setNotchActivity('success');
        addToast('Access token generated', 'success');
        setTimeout(() => setNotchActivity('idle'), 2000);
      } else { setNotchActivity('idle'); addToast(d.error || 'Token generation failed', 'error'); }
    } catch { setNotchActivity('idle'); addToast('Network error', 'error'); }
    finally { setIsGenerating(false); }
  };

  const handleRevokeConsent = async (tokenId) => {
    setNotchActivity('revoking');
    await new Promise(r => setTimeout(r, 500));
    try {
      const res = await fetch(`${BACKEND_URL}/api/consent/revoke/${tokenId}`, { method: 'DELETE' });
      if (res.ok) {
        if (generatedToken?._id === tokenId) setGeneratedToken(null);
        pollActiveConsents(); pollAuditLogs(); setNotchActivity('success');
        addToast('Permission revoked', 'warning');
        setTimeout(() => setNotchActivity('idle'), 2000);
      } else { setNotchActivity('idle'); addToast('Revocation failed', 'error'); }
    } catch { setNotchActivity('idle'); addToast('Error revoking consent', 'error'); }
  };

  // ── File upload ────────────────────────────────────────
  const handleFileChange = (e) => { if (e.target.files?.[0]) setUploadFile(e.target.files[0].name); };
  const handleDragOver   = (e) => e.preventDefault();
  const handleDrop       = (e) => { e.preventDefault(); if (e.dataTransfer.files?.[0]) setUploadFile(e.dataTransfer.files[0].name); };
  const triggerFileInput = () => document.getElementById('file-upload-input').click();

  const handleUploadReport = async (e) => {
    e.preventDefault();
    if (!patientUser || !uploadDiagnosis.trim()) { addToast('Diagnostic title required', 'warning'); return; }
    setIsUploading(true); setUploadSuccess(false); setNotchActivity('syncing');
    await new Promise(r => setTimeout(r, 1200));
    try {
      const res = await fetch(`${BACKEND_URL}/api/hospital/upload-record`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: patientUser._id, hospitalId: 'PATIENT_UPLOAD',
          diagnosis: uploadDiagnosis,
          medications: uploadMeds ? uploadMeds.split(',').map(m => m.trim()) : [],
          allergies: uploadAllergies ? uploadAllergies.split(',').map(a => a.trim()) : [],
          attachmentName: uploadFile || 'health_record.pdf',
        }),
      });
      if (res.ok) {
        setUploadSuccess(true); setUploadDiagnosis(''); setUploadMeds(''); setUploadAllergies(''); setUploadFile('');
        setNotchActivity('success'); addToast('Report synced to registry', 'success');
        setTimeout(() => setNotchActivity('idle'), 2000);
      } else { setNotchActivity('idle'); addToast('Upload failed', 'error'); }
    } catch { setNotchActivity('idle'); addToast('Network error', 'error'); }
    finally { setIsUploading(false); }
  };

  // ── Clinical access ────────────────────────────────────
  const handleFetchRecords = async () => {
    if (!doctorUser) return;
    if (!authTokenInput?.trim()) { addToast('Token ID is required', 'warning'); return; }
    setIsAccessing(true); setErrorMsg(''); setSuccessMsg(''); setRecords([]); setCriticalPatientInfo(null); setIsEmergencyMode(false);
    await new Promise(r => setTimeout(r, 1400));
    try {
      const res = await fetch(`${BACKEND_URL}/api/hospital/fetch-records?patientId=${searchPatientId}&hospitalId=${doctorUser.hospitalId}&tokenId=${authTokenInput}`);
      const d = await res.json();
      if (res.ok && Array.isArray(d.records)) {
        setRecords(d.records); setSuccessMsg('Records loaded — access authorized');
        addToast('Patient records loaded', 'success'); pollAuditLogs();
      } else { setErrorMsg(d.error || 'Access denied'); addToast(d.error || 'Access denied', 'error'); pollAuditLogs(); }
    } catch { setErrorMsg('Network error'); }
    finally { setIsAccessing(false); }
  };

  const handleBreakGlass = async () => {
    if (!doctorUser) return;
    if (!breakGlassReason || breakGlassReason.trim().length < 8) { addToast('Justification must be ≥ 8 characters', 'warning'); return; }
    if (!window.confirm(`⚠️ EMERGENCY OVERRIDE\n\nThis bypasses patient consent. Your identity and reason will be permanently logged.\n\nProceed?`)) return;
    setIsBreakingGlass(true); setErrorMsg(''); setSuccessMsg(''); setRecords([]); setCriticalPatientInfo(null); setIsEmergencyMode(false);
    await new Promise(r => setTimeout(r, 1800));
    try {
      const res = await fetch(`${BACKEND_URL}/api/emergency/break-glass`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: searchPatientId, hospitalId: doctorUser.hospitalId, doctorName: doctorUser.name, reason: breakGlassReason }),
      });
      const d = await res.json();
      if (res.ok && Array.isArray(d.records)) {
        setRecords(d.records); setCriticalPatientInfo(d.patient); setIsEmergencyMode(true);
        setSuccessMsg('Emergency override successful — records accessed');
        addToast('Emergency override logged', 'warning'); pollAuditLogs();
      } else { setErrorMsg(d.error || 'Override failed'); addToast(d.error || 'Override failed', 'error'); pollAuditLogs(); }
    } catch { setErrorMsg('Network error'); }
    finally { setIsBreakingGlass(false); }
  };

  const handleAutoFillToken = () => {
    if (activeConsents.length > 0) {
      setAuthTokenInput(activeConsents[0]._id); setSearchPatientId(activeConsents[0].patientId);
      addToast('Token auto-filled', 'info');
    } else { addToast('No active token — generate one on patient device first', 'warning'); }
  };

  const handleResetSandbox = async () => {
    try {
      await fetch(`${BACKEND_URL}/api/test/reset`, { method: 'POST' });
      setPatientUser(null); setDoctorUser(null); setRecords([]); setActiveConsents([]);
      setGeneratedToken(null); setAuditLogs([]); setSuccessMsg(''); setErrorMsg('');
      addToast('Sandbox reset complete', 'info'); fetchPatients(); pollAuditLogs();
    } catch { addToast('Reset failed', 'error'); }
  };

  // ── Derived ────────────────────────────────────────────
  const allAllergies     = records ? [...new Set(records.flatMap(r => r.allergies || []))] : [];
  const filteredRecords  = records.filter(r => timelineFilter === 'ALL' || r.hospitalId === timelineFilter);
  const emergencyOverrides = auditLogs.filter(l => l.action === 'EMERGENCY_OVERRIDE').length;
  const activeGrants       = auditLogs.filter(l => l.action === 'CONSENT_GRANTED').length;

  // ── Notch color ────────────────────────────────────────
  const notchColor = { idle: '#0f1623', syncing: '#1e3a5f', revoking: '#2d1b4e', success: '#0a3d2e' }[notchActivity];
  const notchBorder = { idle: 'transparent', syncing: '#1976d2', revoking: '#8b5cf6', success: '#10b981' }[notchActivity];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {/* ── TOASTS ───────────────────────────────────────── */}
      <Box sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 1 }}>
        {toasts.map(t => (
          <Alert
            key={t.id}
            severity={t.severity}
            variant="filled"
            sx={{
              minWidth: 280, maxWidth: 380,
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              animation: 'slideIn 0.35s cubic-bezier(0.175,0.885,0.32,1.275)',
              '@keyframes slideIn': { from: { opacity: 0, transform: 'translateX(20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
              fontSize: '0.8125rem',
            }}
          >
            {t.message}
          </Alert>
        ))}
      </Box>

      <Box sx={{ maxWidth: 1480, mx: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 2.5, minHeight: '100vh' }}>

        {/* ── HEADER ─────────────────────────────────────── */}
        <Paper
          sx={{
            px: 3, py: 1.5,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: 'rgba(15,22,35,0.85)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 3,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar sx={{ background: 'rgba(25,118,210,0.15)', border: '1px solid rgba(25,118,210,0.3)', width: 40, height: 40 }}>
              <HealthAndSafetyIcon sx={{ color: '#42a5f5', fontSize: 22 }} />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 800, background: 'linear-gradient(135deg,#fff,#42a5f5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                MedTrust Console
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: -0.25 }}>
                Decentralized Consent Registry &amp; Secure Health Information Exchange
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Chip
              icon={<LiveDot />}
              label="SECURE NODES ACTIVE"
              size="small"
              sx={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', fontWeight: 700, fontSize: '0.68rem', letterSpacing: 0.6 }}
            />
            <Button variant="outlined" size="small" startIcon={<RefreshIcon />} onClick={handleResetSandbox}
              sx={{ borderColor: 'rgba(255,255,255,0.1)', color: 'text.secondary', '&:hover': { borderColor: 'error.main', color: 'error.main', background: 'rgba(239,68,68,0.05)' } }}
            >
              Reset Sandbox
            </Button>
          </Stack>
        </Paper>

        {/* ── AUDIT LEDGER ────────────────────────────────── */}
        <Paper
          sx={{
            p: 2.5,
            background: 'rgba(4,8,16,0.97)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 3,
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2} mb={2}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', animation: 'pulse 1.6s infinite', '@keyframes pulse': { '0%,100%': { boxShadow: '0 0 0 0 rgba(16,185,129,0.5)' }, '70%': { boxShadow: '0 0 0 6px rgba(16,185,129,0)' } } }} />
              <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}>
                Central Registry — Compliance Audit Ledger
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Chip label={`${auditLogs.length} Logs`} size="small" sx={{ background: 'rgba(25,118,210,0.1)', border: '1px solid rgba(25,118,210,0.2)', color: '#42a5f5', fontFamily: 'monospace', fontWeight: 700 }} />
              <Chip label={`${activeGrants} Grants`} size="small" sx={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', fontFamily: 'monospace', fontWeight: 700 }} />
              <Chip label={`${emergencyOverrides} Overrides`} size="small" sx={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', fontFamily: 'monospace', fontWeight: 700 }} />
              <IconButton size="small" onClick={pollAuditLogs} sx={{ color: 'text.secondary', '&:hover': { color: 'primary.light' } }}>
                <RefreshIcon fontSize="small" />
              </IconButton>
            </Stack>
          </Stack>

          {/* Console */}
          <Box sx={{
            fontFamily: '"JetBrains Mono","Fira Code",monospace',
            fontSize: '0.7rem',
            background: '#020407',
            border: '1px solid rgba(255,255,255,0.04)',
            borderRadius: 1.5,
            height: 130,
            overflowY: 'auto',
            p: 1.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
            '&::-webkit-scrollbar': { width: '3px' },
            '&::-webkit-scrollbar-thumb': { background: 'rgba(255,255,255,0.08)', borderRadius: '2px' },
          }}>
            {auditLogs.length === 0 ? (
              <Typography sx={{ color: 'text.disabled', fontFamily: 'inherit', fontSize: 'inherit', m: 'auto' }}>
                Waiting for security events...
              </Typography>
            ) : (
              auditLogs.map((log, i) => {
                const colors = {
                  EMERGENCY_OVERRIDE: '#ef4444',
                  RECORD_ACCESS_DENIED: '#f59e0b',
                  CONSENT_REVOKED: '#8b5cf6',
                  CONSENT_GRANTED: '#10b981',
                  REPORT_UPLOADED: '#10b981',
                };
                const color = colors[log.action] || '#6b7280';
                const isNew = i === 0 && (new Date() - new Date(log.timestamp) < 4000);
                return (
                  <Box key={log._id || log.timestamp}
                    sx={{ display: 'flex', gap: 1.5, p: 0.5, borderRadius: 0.5,
                      background: isNew ? 'rgba(245,158,11,0.1)' : 'transparent',
                      transition: 'background 3s ease', '&:hover': { background: 'rgba(255,255,255,0.025)' }
                    }}
                  >
                    <span style={{ color: '#334155', minWidth: 68, flexShrink: 0 }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                    <span style={{ color, fontWeight: 700, minWidth: 150, flexShrink: 0 }}>[{log.action}]</span>
                    <span style={{ color: '#cbd5e1', flex: 1 }}>{log.details}</span>
                    <span style={{ color: '#334155', fontSize: '0.65rem' }}>{log.hospitalId}</span>
                  </Box>
                );
              })
            )}
          </Box>
        </Paper>

        {/* ── MAIN GRID ───────────────────────────────────── */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '400px 1fr' }, gap: 3, alignItems: 'start' }}>

          {/* ── PATIENT COLUMN ───────────────────────────── */}
          <Box>
            <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', mb: 1 }}>
              View 1 — Patient Mobile App
            </Typography>

            {/* PHONE CHASSIS */}
            <Box sx={{
              position: 'relative',
              width: 375, height: 780,
              background: 'linear-gradient(160deg,#1a2335,#0d1420)',
              border: '10px solid #1e2d44',
              borderRadius: '44px',
              boxShadow: '0 40px 80px rgba(0,0,0,0.8),inset 0 3px 10px rgba(255,255,255,0.1),0 0 0 1px #2d3d55',
              display: 'flex', flexDirection: 'column',
              overflow: 'hidden', mx: 'auto',
              animation: 'phoneRise 0.6s cubic-bezier(0.175,0.885,0.32,1.275) both',
              '@keyframes phoneRise': { from: { opacity: 0, transform: 'translateY(20px) scale(0.97)' }, to: { opacity: 1, transform: 'translateY(0) scale(1)' } },
            }}>
              {/* Side buttons */}
              {[{ top: 140, left: -7, h: 40 }, { top: 190, left: -7, h: 40 }, { top: 165, right: -7, h: 60, isRight: true }].map((b, i) => (
                <Box key={i} sx={{ position: 'absolute', width: 3, height: b.h, background: '#2d3d55', borderRadius: 1, top: b.top, left: b.left, right: b.right }} />
              ))}

              {/* Dynamic Island */}
              <Box sx={{
                position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
                width: notchActivity === 'idle' ? 140 : 200,
                height: notchActivity === 'idle' ? 28 : 36,
                background: notchColor,
                borderRadius: '0 0 18px 18px',
                border: `1px solid ${notchBorder}`,
                borderTop: 'none',
                zIndex: 100,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1,
                transition: 'all 0.4s cubic-bezier(0.175,0.885,0.32,1.275)',
                boxShadow: notchActivity !== 'idle' ? `0 4px 16px ${notchBorder}40` : 'none',
                pb: 0.5,
              }}>
                {notchActivity === 'idle' && <>
                  <Box sx={{ width: 42, height: 4, background: '#0a1020', borderRadius: 1 }} />
                  <Box sx={{ width: 6, height: 6, background: '#0a1020', borderRadius: '50%' }} />
                </>}
                {notchActivity === 'syncing' && <Stack direction="row" alignItems="center" spacing={0.5}>
                  <CircularProgress size={12} thickness={5} sx={{ color: '#42a5f5' }} />
                  <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#42a5f5' }}>Encrypting...</Typography>
                </Stack>}
                {notchActivity === 'revoking' && <Stack direction="row" alignItems="center" spacing={0.5}>
                  <LockOutlinedIcon sx={{ fontSize: 12, color: '#a78bfa' }} />
                  <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#a78bfa' }}>Revoking...</Typography>
                </Stack>}
                {notchActivity === 'success' && <Stack direction="row" alignItems="center" spacing={0.5}>
                  <VerifiedUserIcon sx={{ fontSize: 12, color: '#10b981' }} />
                  <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#10b981' }}>Synced ✓</Typography>
                </Stack>}
              </Box>

              {/* Screen */}
              <Box sx={{ flex: 1, background: '#090f1c', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Status bar */}
                <Box sx={{ height: 50, background: 'rgba(9,15,28,0.97)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', pb: 1, borderBottom: '1px solid rgba(255,255,255,0.04)', position: 'relative', flexShrink: 0 }}>
                  <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', position: 'absolute', right: 16, bottom: 8, fontFamily: 'monospace' }}>📶 🛜 🔋</Typography>
                  <Typography sx={{ fontSize: '0.75rem', fontWeight: 800, background: 'linear-gradient(135deg,#fff,#42a5f5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    MyHealth Wallet
                  </Typography>
                </Box>

                {/* Scrollable content */}
                <Box sx={{ flex: 1, overflowY: 'auto', p: 2, pb: 5, display: 'flex', flexDirection: 'column', gap: 2, '&::-webkit-scrollbar': { width: '2px' }, '&::-webkit-scrollbar-thumb': { background: 'rgba(255,255,255,0.06)' } }}>

                  {!patientUser ? (
                    /* ── Patient Login Wrapper ─── */
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {/* Login Guard Card */}
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 2, background: 'rgba(9,15,28,0.7)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 3, animation: 'fadeUp 0.4s ease both', '@keyframes fadeUp': { from: { opacity: 0, transform: 'translateY(10px)' }, to: { opacity: 1, transform: 'translateY(0)' } } }}>
                        <Avatar sx={{ mx: 'auto', width: 52, height: 52, background: 'rgba(25,118,210,0.1)', border: '1px solid rgba(25,118,210,0.25)' }}>
                          <LockOutlinedIcon sx={{ color: '#42a5f5', fontSize: 26 }} />
                        </Avatar>
                        <Typography variant="h6" align="center" sx={{ fontSize: '0.95rem' }}>Wallet Authentication</Typography>
                        <Typography variant="body2" align="center" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                          Identify using your ABHA registered profile and secure PIN.
                        </Typography>

                        {patientAuthError && <Alert severity="error" sx={{ fontSize: '0.75rem', py: 0.5 }}>{patientAuthError}</Alert>}

                        <Box component="form" onSubmit={handlePatientLogin} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Choose Account</Typography>
                            <Select value={patientLoginId} onChange={e => setPatientLoginId(e.target.value)}>
                              <MenuItem value="PATIENT123">Burri (PATIENT123)</MenuItem>
                              <MenuItem value="PATIENT456">Aishwarya Sen (PATIENT456)</MenuItem>
                              <MenuItem value="PATIENT789">David Miller (PATIENT789)</MenuItem>
                            </Select>
                          </Box>

                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Secure Wallet PIN</Typography>
                            <TextField type="password" size="small" placeholder="e.g. 1234" value={patientPin} onChange={e => setPatientPin(e.target.value)} required />
                          </Box>

                          <Button type="submit" variant="contained" fullWidth startIcon={<LockOpenIcon />} sx={{ mt: 0.5 }}>
                            Unlock Health Wallet
                          </Button>
                          <Button variant="outlined" color="primary" fullWidth onClick={handleDemoPatientLogin} sx={{ mt: 0.5 }}>
                            Quick Demo Unlock (Burri)
                          </Button>
                        </Box>

                        <Paper sx={{ p: 1.5, background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: 1.5, textAlign: 'center' }}>
                          <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                            Demo PIN: <Box component="code" sx={{ background: 'rgba(25,118,210,0.1)', color: '#42a5f5', px: 0.75, py: 0.25, borderRadius: 0.5, fontFamily: 'monospace', fontWeight: 700 }}>1234</Box>
                          </Typography>
                        </Paper>
                      </Box>

                      {/* Disabled Token Generator Placeholder */}
                      <Card sx={{ opacity: 0.5, border: '1px dashed rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.01)', flexShrink: 0 }}>
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                            <VpnKeyIcon sx={{ color: 'text.disabled', fontSize: 18 }} />
                            <Typography variant="subtitle2" sx={{ fontSize: '0.8rem', color: 'text.disabled' }}>Authorize Record Access</Typography>
                          </Stack>
                          <Typography sx={{ fontSize: '0.72rem', color: 'text.disabled', mb: 1.5 }}>
                            Grant temporary 15-min access tokens to verified hospitals. (Authenticate to enable)
                          </Typography>
                          <Button variant="contained" disabled fullWidth startIcon={<QrCodeIcon />}>
                            Generate Access Token
                          </Button>
                        </CardContent>
                      </Card>
                    </Box>

                  ) : (
                    <>
                      {/* ── Token Generator ─── */}
                      <Card sx={{ flexShrink: 0 }}>
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                            <VpnKeyIcon sx={{ color: 'primary.light', fontSize: 18 }} />
                            <Typography variant="subtitle2" sx={{ fontSize: '0.8rem' }}>Authorize Record Access</Typography>
                          </Stack>
                          <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mb: 1.5 }}>
                            Grant temporary 15-min access tokens to verified hospitals.
                          </Typography>

                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 1.5 }}>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Hospital Directory</Typography>
                            <Select value={targetHospital} onChange={e => setTargetHospital(e.target.value)}>
                              <MenuItem value="HOSPITAL_A">🏥 Hospital A — Apex General</MenuItem>
                              <MenuItem value="HOSPITAL_B">🏥 Hospital B — City Clinic</MenuItem>
                            </Select>
                          </Box>

                          <Button variant="contained" fullWidth onClick={handleGenerateConsent} disabled={isGenerating}
                            startIcon={isGenerating ? <CircularProgress size={14} color="inherit" /> : <QrCodeIcon />}>
                            {isGenerating ? 'Authorizing...' : 'Generate Access Token'}
                          </Button>
                        </CardContent>
                      </Card>

                      {/* ── QR Token ─── */}
                      {generatedToken && (
                        <Card sx={{ background: '#fff', color: '#0f172a', flexShrink: 0 }}>
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 }, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
                            <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: '#9ca3af' }}>Consent QR Code</Typography>
                            <Box sx={{ position: 'relative', width: 130, height: 130, border: '1px solid #e5e7eb', borderRadius: 1, overflow: 'hidden', background: '#fff', p: 0.75 }}>
                              <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
                                <rect width="100" height="100" fill="#ffffff" />
                                <rect x="5" y="5" width="25" height="25" fill="#111" /><rect x="10" y="10" width="15" height="15" fill="#fff" /><rect x="12.5" y="12.5" width="10" height="10" fill="#111" />
                                <rect x="70" y="5" width="25" height="25" fill="#111" /><rect x="75" y="10" width="15" height="15" fill="#fff" /><rect x="77.5" y="12.5" width="10" height="10" fill="#111" />
                                <rect x="5" y="70" width="25" height="25" fill="#111" /><rect x="10" y="75" width="15" height="15" fill="#fff" /><rect x="12.5" y="77.5" width="10" height="10" fill="#111" />
                                <rect x="70" y="70" width="25" height="25" fill="#111" /><rect x="75" y="75" width="15" height="15" fill="#fff" /><rect x="77.5" y="77.5" width="10" height="10" fill="#111" />
                                <rect x="35" y="15" width="10" height="5" fill="#111" /><rect x="40" y="25" width="15" height="10" fill="#111" />
                                <rect x="15" y="40" width="10" height="20" fill="#111" /><rect x="35" y="45" width="15" height="15" fill="#111" />
                                <rect x="55" y="35" width="10" height="25" fill="#111" /><rect x="40" y="70" width="20" height="10" fill="#111" />
                              </svg>
                              <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: '#10b981', boxShadow: '0 0 6px #10b981', animation: 'sweep 2.5s linear infinite', '@keyframes sweep': { '0%': { top: '0%' }, '50%': { top: '97%' }, '100%': { top: '0%' } } }} />
                            </Box>
                            <Box textAlign="center" sx={{ width: '100%' }}>
                              <Typography sx={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: 1, color: '#9ca3af', textTransform: 'uppercase' }}>Token ID</Typography>
                              <Stack direction="row" alignItems="center" justifyContent="center" spacing={1} sx={{ mt: 0.25 }}>
                                <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1, color: '#111827' }}>{generatedToken._id}</Typography>
                                <IconButton size="small" onClick={() => { navigator.clipboard.writeText(generatedToken._id); addToast('Token ID copied to clipboard!', 'success'); }} sx={{ color: 'primary.main', p: 0.5 }}>
                                  <ContentCopyIcon sx={{ fontSize: 15 }} />
                                </IconButton>
                              </Stack>
                              <Typography sx={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: 600, mt: 0.5 }}>
                                Expires in: <Box component="span" sx={{ fontFamily: 'monospace' }}>{formatTime(tokenTimeLeft)}</Box>
                              </Typography>
                            </Box>
                          </CardContent>
                        </Card>
                      )}

                      {/* ── Patient Profile Card ─── */}
                      <Card sx={{ background: 'linear-gradient(140deg,rgba(30,25,70,0.9),rgba(45,15,60,0.85))', border: '1px solid rgba(139,92,246,0.2)', flexShrink: 0 }}>
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Stack direction="row" alignItems="center" spacing={1.5} mb={1.5}>
                            <Avatar sx={{ background: 'rgba(255,255,255,0.07)', width: 40, height: 40, fontSize: '1.2rem' }}>👤</Avatar>
                            <Box flex={1}>
                              <Typography variant="subtitle2" sx={{ fontSize: '0.875rem' }}>{patientUser?.name || 'Unknown'}</Typography>
                              <Chip label="ABHA REGISTERED" size="small" sx={{ height: 16, fontSize: '0.6rem', background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', mt: 0.25 }} />
                            </Box>
                            <Button size="small" variant="outlined" startIcon={<LogoutIcon fontSize="small" />} onClick={handlePatientLogout}
                              sx={{ fontSize: '0.7rem', py: 0.25, px: 1, borderColor: 'rgba(255,255,255,0.15)', color: 'text.secondary', minWidth: 0 }}>
                              Exit
                            </Button>
                          </Stack>
                          <Stack spacing={0.5}>
                            <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>ABHA ID: <Box component="span" sx={{ color: 'text.primary', fontWeight: 500 }}>{patientUser?.abhaId}</Box></Typography>
                            <Stack direction="row" spacing={3}>
                              <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>Age: <Box component="span" sx={{ color: 'text.primary', fontWeight: 500 }}>{patientUser?.age}</Box></Typography>
                              <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>Blood: <Box component="span" sx={{ color: '#ef4444', fontWeight: 700 }}>{patientUser?.bloodGroup}</Box></Typography>
                            </Stack>
                            <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>Nodes: <Box component="span" sx={{ color: '#42a5f5', fontWeight: 500 }}>{(patientUser?.recordLocations || []).join(', ')}</Box></Typography>
                          </Stack>
                        </CardContent>
                      </Card>

                      {/* ── Upload Report ─── */}
                      <Card sx={{ border: '1px solid rgba(16,185,129,0.15)', flexShrink: 0 }}>
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                            <UploadFileIcon sx={{ color: 'secondary.light', fontSize: 18 }} />
                            <Typography variant="subtitle2" sx={{ fontSize: '0.8rem' }}>Upload Medical Document</Typography>
                          </Stack>
                          <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mb: 1.5 }}>
                            Upload lab reports to sync with your global records.
                          </Typography>

                          {uploadSuccess && <Alert severity="success" sx={{ mb: 1.5, fontSize: '0.75rem', py: 0.25 }}>Report uploaded &amp; synchronized!</Alert>}

                          <Box component="form" onSubmit={handleUploadReport} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Diagnostic Title *</Typography>
                              <TextField placeholder="e.g. Chest X-Ray, Blood Work" value={uploadDiagnosis} onChange={e => setUploadDiagnosis(e.target.value)} required />
                            </Box>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Medications (comma separated)</Typography>
                              <TextField placeholder="e.g. Lipitor 10mg, Vitamin D" value={uploadMeds} onChange={e => setUploadMeds(e.target.value)} />
                            </Box>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Allergies (comma separated)</Typography>
                              <TextField placeholder="e.g. Penicillin, Statin" value={uploadAllergies} onChange={e => setUploadAllergies(e.target.value)} />
                            </Box>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Attachment File</Typography>
                              <input type="file" id="file-upload-input" style={{ display: 'none' }} onChange={handleFileChange} />
                              <Box onClick={triggerFileInput} onDragOver={handleDragOver} onDrop={handleDrop}
                                sx={{
                                  border: '1.5px dashed rgba(255,255,255,0.12)', borderRadius: 1.5,
                                  p: 2, textAlign: 'center', cursor: 'pointer',
                                  background: 'rgba(0,0,0,0.15)',
                                  transition: 'all 0.2s',
                                  '&:hover': { borderColor: 'secondary.main', background: 'rgba(16,185,129,0.04)' },
                                }}>
                                <UploadFileIcon sx={{ color: uploadFile ? 'secondary.light' : 'text.disabled', mb: 0.5, fontSize: 20 }} />
                                <Typography sx={{ fontSize: '0.7rem', color: uploadFile ? 'secondary.light' : 'text.secondary', fontWeight: uploadFile ? 600 : 400 }}>
                                  {uploadFile ? `📄 ${uploadFile}` : 'Drag & Drop or Click to Upload'}
                                </Typography>
                              </Box>
                            </Box>

                            <Button type="submit" variant="contained" color="secondary" fullWidth disabled={isUploading || !uploadDiagnosis}
                              startIcon={isUploading ? <CircularProgress size={14} color="inherit" /> : <UploadFileIcon />} sx={{ mt: 0.5 }}>
                              {isUploading ? 'Syncing...' : 'Upload & Sync Report'}
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>

                      {/* ── Active Consents ─── */}
                      <Card sx={{ border: '1px solid rgba(25,118,210,0.15)', flexShrink: 0 }}>
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                            <ShieldIcon sx={{ color: 'primary.light', fontSize: 18 }} />
                            <Typography variant="subtitle2" sx={{ fontSize: '0.8rem' }}>Active Authorizations</Typography>
                            <Chip label={activeConsents.length} size="small" color="primary" sx={{ ml: 'auto', height: 18, fontSize: '0.65rem' }} />
                          </Stack>

                          {activeConsents.length === 0 ? (
                            <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled', fontStyle: 'italic', textAlign: 'center', py: 1 }}>
                              No active hospital permissions granted.
                            </Typography>
                          ) : (
                            <Stack spacing={1}>
                              {activeConsents.map(token => (
                                <Box key={token._id}
                                  sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 1.5, px: 1.5, py: 1 }}>
                                  <Stack direction="row" alignItems="center" spacing={1}>
                                    <Box sx={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', animation: 'pulse 1.5s infinite', flexShrink: 0 }} />
                                    <Box>
                                      <Typography sx={{ fontSize: '0.78rem', fontWeight: 600 }}>{token?.allowedHospitalId?.replace('_', ' ') || 'Unknown Hospital'}</Typography>
                                      <Typography sx={{ fontSize: '0.65rem', fontFamily: 'monospace', color: 'text.disabled' }}>{token?._id}</Typography>
                                    </Box>
                                  </Stack>
                                  <IconButton size="small" color="error" onClick={() => handleRevokeConsent(token?._id)}
                                    sx={{ border: '1px solid rgba(239,68,68,0.25)', borderRadius: 1, p: 0.5 }}>
                                    <DeleteOutlineIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </Box>
                              ))}
                            </Stack>
                          )}
                        </CardContent>
                      </Card>
                    </>
                  )}
                </Box>

                {/* Home indicator */}
                <Box sx={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', width: 110, height: 4, background: 'rgba(255,255,255,0.3)', borderRadius: 2 }} />
              </Box>
            </Box>
          </Box>

          {/* ── DOCTOR COLUMN ────────────────────────────── */}
          <Box>
            <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', mb: 1 }}>
              View 2 — Doctor Clinical Portal
            </Typography>

            <Paper
              sx={{
                position: 'relative',
                p: 3, minHeight: 780,
                background: isEmergencyMode ? 'rgba(30,5,5,0.9)' : 'rgba(15,22,35,0.85)',
                backdropFilter: 'blur(20px)',
                border: `1px solid ${isEmergencyMode ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.07)'}`,
                borderRadius: 3,
                boxShadow: isEmergencyMode ? '0 0 50px rgba(239,68,68,0.15)' : '0 16px 48px rgba(0,0,0,0.4)',
                display: 'flex', flexDirection: 'column', gap: 2.5,
                transition: 'all 0.4s ease',
              }}
            >
              {!doctorUser ? (
                /* ── Doctor Login ──── */
                <Box sx={{ maxWidth: 420, mx: 'auto', my: 'auto', display: 'flex', flexDirection: 'column', gap: 2.5, width: '100%' }}>
                  <Avatar sx={{ mx: 'auto', width: 60, height: 60, background: 'rgba(25,118,210,0.1)', border: '1px solid rgba(25,118,210,0.25)', fontSize: '2rem' }}>
                    🏥
                  </Avatar>
                  <Box textAlign="center">
                    <Typography variant="h5" sx={{ mb: 0.5 }}>Clinical EHR Authentication</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                      Log in with your clinician credentials to access the EHR portal.
                    </Typography>
                  </Box>

                  {doctorAuthError && <Alert severity="error">{doctorAuthError}</Alert>}

                  <Box component="form" onSubmit={handleDoctorLogin} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Doctor Account</Typography>
                      <Select value={doctorUsername} onChange={e => setDoctorUsername(e.target.value)}>
                        <MenuItem value="dr_connor">Dr. Sarah Connor (dr_connor)</MenuItem>
                        <MenuItem value="dr_smith">Dr. John Smith (dr_smith)</MenuItem>
                      </Select>
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Secure EHR PIN</Typography>
                      <TextField type="password" placeholder="e.g. 5678" value={doctorPin} onChange={e => setDoctorPin(e.target.value)} required />
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Hospital Node</Typography>
                      <Select value={doctorHospital} onChange={e => setDoctorHospital(e.target.value)}>
                        <MenuItem value="HOSPITAL_A">🏥 Hospital A — Apex General</MenuItem>
                        <MenuItem value="HOSPITAL_B">🏥 Hospital B — City Clinic</MenuItem>
                      </Select>
                    </Box>

                    <Button type="submit" variant="contained" color="secondary" size="large" fullWidth startIcon={<LocalHospitalIcon />}>
                      Authenticate Session
                    </Button>
                    <Button variant="outlined" color="secondary" fullWidth onClick={handleDemoDoctorLogin} sx={{ mt: 0.5 }}>
                      Quick Clinician Access
                    </Button>
                  </Box>

                  <Paper sx={{ p: 1.5, background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: 1.5, textAlign: 'center' }}>
                    <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                      Demo Clinician PIN: <Box component="code" sx={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', px: 0.75, py: 0.25, borderRadius: 0.5, fontFamily: 'monospace', fontWeight: 700 }}>5678</Box>
                    </Typography>
                  </Paper>
                </Box>

              ) : (
                <>
                  {/* ── Doctor Header ──── */}
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}
                    sx={{ pb: 2.5, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                    <Box>
                      <Chip label={`Node: ${doctorUser?.hospitalId?.replace('_', ' ')}`} size="small" color="primary" variant="outlined"
                        sx={{ mb: 0.75, fontWeight: 700, fontSize: '0.7rem', letterSpacing: 0.5 }} />
                      <Typography variant="h5" sx={{ fontSize: '1.3rem', letterSpacing: '-0.4px' }}>ApexCare Clinical EHR</Typography>
                    </Box>
                    <Paper sx={{ position: 'absolute', top: 24, right: 24, zIndex: 10, display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 1.5 }}>
                      <Avatar sx={{ width: 28, height: 28, background: 'rgba(16,185,129,0.1)', fontSize: '0.9rem' }}>🥼</Avatar>
                      <Typography sx={{ fontSize: '0.85rem', fontWeight: 600 }}>{doctorUser.name}</Typography>
                      <Button size="small" variant="outlined" startIcon={<LogoutIcon fontSize="small" />} onClick={handleDoctorLogout}
                        sx={{ fontSize: '0.7rem', borderColor: 'rgba(255,255,255,0.15)', color: 'text.secondary', '&:hover': { borderColor: 'error.main', color: 'error.main' }, ml: 0.5, minWidth: 0 }}>
                        Exit
                      </Button>
                    </Paper>
                  </Stack>

                  {/* ── Controls Grid ──── */}
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                    {/* Consent Intake */}
                    <Card sx={{ border: '1px solid rgba(25,118,210,0.18)', display: 'flex', flexDirection: 'column', height: '100%' }}>
                      <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5, flexGrow: 1 }}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <VpnKeyIcon color="primary" sx={{ fontSize: 20 }} />
                          <Typography variant="h6" sx={{ fontSize: '0.9rem' }}>Secure Consent Intake</Typography>
                        </Stack>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                          Provide patient ID and registry token to fetch clinical history.
                        </Typography>

                        <Stack spacing={1.5}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Patient ID / ABHA ID</Typography>
                            <TextField placeholder="e.g. PATIENT123" value={searchPatientId} onChange={e => setSearchPatientId(e.target.value)} />
                          </Box>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Active Token ID</Typography>
                            <TextField
                              id="doctor-token-field"
                              placeholder="e.g. TOK-B-XXXXXX"
                              value={authTokenInput}
                              onChange={e => setAuthTokenInput(e.target.value)}
                              InputProps={{
                                  endAdornment: (
                                    <Tooltip title="Auto-fill from active patient token">
                                      <IconButton edge="end" size="small" onClick={handleAutoFillToken} sx={{ color: 'primary.light' }}>
                                        <QrCodeScannerIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  )
                                }}
                            />
                            {generatedToken || activeConsents.length > 0 ? (
                              <Button
                                variant="outlined"
                                color="primary"
                                size="small"
                                onClick={handleAutoFillToken}
                                startIcon={<QrCodeScannerIcon />}
                                sx={{ mt: 1, borderStyle: 'dashed', py: 0.75, textTransform: 'none', fontSize: '0.75rem' }}
                              >
                                Auto-fill Token: {generatedToken?._id || activeConsents[0]?._id}
                              </Button>
                            ) : (
                              <Button
                                variant="outlined"
                                size="small"
                                disabled
                                startIcon={<QrCodeScannerIcon />}
                                sx={{ mt: 1, py: 0.75, textTransform: 'none', fontSize: '0.75rem' }}
                              >
                                No Active Token (Generate in Patient App)
                              </Button>
                            )}
                          </Box>
                        </Stack>

                        <Button variant="contained" color="secondary" fullWidth onClick={handleFetchRecords} disabled={isAccessing}
                          startIcon={isAccessing ? <CircularProgress size={14} color="inherit" /> : <MedicalInformationIcon />}
                          sx={{ mt: 'auto' }}>
                          {isAccessing ? 'Verifying Token...' : 'Fetch Patient Records'}
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Break Glass */}
                    <Card sx={{ border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.02)', display: 'flex', flexDirection: 'column', height: '100%' }}>
                      <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5, flexGrow: 1 }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <EmergencyIcon sx={{ color: 'error.main', fontSize: 20 }} />
                            <Typography variant="h6" sx={{ fontSize: '0.9rem', color: 'error.main' }}>Emergency Override</Typography>
                          </Stack>
                          <Box sx={{ width: 9, height: 9, borderRadius: '50%', background: '#ef4444', animation: 'dangerPulse 1.2s infinite', '@keyframes dangerPulse': { '0%,100%': { boxShadow: '0 0 0 0 rgba(239,68,68,0.6)' }, '70%': { boxShadow: '0 0 0 7px rgba(239,68,68,0)' } } }} />
                        </Stack>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                          Bypass consent validation for incapacitated patients. Override reason is permanently logged.
                        </Typography>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Medical Justification (min. 8 chars)</Typography>
                          <TextField
                            id="doctor-reason-field"
                            placeholder="e.g. Unresponsive in trauma bay"
                            value={breakGlassReason}
                            onChange={e => setBreakGlassReason(e.target.value)}
                            multiline rows={4}
                          />
                        </Box>

                        <Button variant="contained" color="error" fullWidth onClick={handleBreakGlass} disabled={isBreakingGlass}
                          startIcon={isBreakingGlass ? <CircularProgress size={14} color="inherit" /> : <EmergencyIcon />}
                          sx={{ mt: 'auto', fontWeight: 700 }}>
                          {isBreakingGlass ? 'Bypassing Security...' : '🚨 Emergency Break-Glass'}
                        </Button>
                      </CardContent>
                    </Card>
                  </Box>

                  {/* ── Feedback Banners ──── */}
                  {successMsg && <Alert severity="success" icon={<VerifiedUserIcon />}>{successMsg}</Alert>}
                  {errorMsg && <Alert severity="error">⚠ ACCESS DENIED: {errorMsg}</Alert>}

                  {/* ── Allergy Alert ──── */}
                  {allAllergies.length > 0 && (
                    <Alert severity="error" variant="filled" icon={<WarningAmberIcon />}
                      sx={{ '& .MuiAlert-message': { fontSize: '0.85rem' } }}>
                      <Typography variant="subtitle2" sx={{ mb: 0.25 }}>CRITICAL DRUG ALLERGY ALERT</Typography>
                      Patient is allergic to: <strong>{allAllergies.join(', ')}</strong>. Avoid matching substances.
                    </Alert>
                  )}

                  {/* ── Emergency Profile ──── */}
                  {isEmergencyMode && criticalPatientInfo && (
                    <Paper sx={{ p: 2, border: '1px dashed rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.06)', borderRadius: 2 }}>
                      <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase', color: 'error.main', mb: 1.5 }}>
                        🚨 Emergency Profile Access Activated
                      </Typography>
                      <Grid container spacing={1.5}>
                        {[
                          { label: 'Patient Name', value: criticalPatientInfo.name },
                          { label: 'ABHA ID', value: criticalPatientInfo.abhaId },
                          { label: 'Blood Group', value: criticalPatientInfo.bloodGroup, isBlood: true },
                          { label: 'Age', value: criticalPatientInfo.age },
                        ].map(({ label, value, isBlood }) => (
                          <Grid item xs={6} sm={3} key={label}>
                            <Typography sx={{ fontSize: '0.68rem', color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>{label}</Typography>
                            {isBlood ? (
                              <Chip label={value} size="small" color="error" sx={{ fontWeight: 800, mt: 0.5 }} />
                            ) : (
                              <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, mt: 0.25 }}>{value}</Typography>
                            )}
                          </Grid>
                        ))}
                      </Grid>
                    </Paper>
                  )}

                  {/* ── EHR Timeline ──── */}
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5}
                      sx={{ mb: 2, pl: 1.5, borderLeft: '3px solid', borderColor: 'primary.main' }}>
                      <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', letterSpacing: 0.8, fontSize: '0.78rem', color: 'text.secondary' }}>
                        Longitudinal Health Record Timeline
                      </Typography>

                      {records.length > 0 && (
                        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                          <FilterListIcon sx={{ color: 'text.disabled', fontSize: 16 }} />
                          {[
                            { value: 'ALL', label: 'All' },
                            { value: 'HOSPITAL_A', label: 'Apex General' },
                            { value: 'HOSPITAL_B', label: 'City Clinic' },
                            { value: 'PATIENT_UPLOAD', label: 'Patient Upload' },
                          ].map(({ value, label }) => (
                            <Chip key={value} label={label} size="small" clickable
                              onClick={() => setTimelineFilter(value)}
                              color={timelineFilter === value ? 'primary' : 'default'}
                              variant={timelineFilter === value ? 'filled' : 'outlined'}
                              sx={{ fontSize: '0.7rem', fontWeight: 600 }}
                            />
                          ))}
                          <IconButton size="small" onClick={handleFetchRecords} sx={{ color: 'text.disabled' }}>
                            <RefreshIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      )}
                    </Stack>

                    {/* Loading skeleton */}
                    {isAccessing && (
                      <Stack spacing={2}>
                        {[0, 1].map(i => (
                          <Card key={i} sx={{ p: 2, opacity: 0.7 }}>
                            <Stack spacing={1.5}>
                              <Stack direction="row" justifyContent="space-between"><Skeleton width={140} height={12} /><Skeleton width={70} height={18} /></Stack>
                              <Skeleton width="80%" height={18} />
                              <Stack direction="row" spacing={1}><Skeleton width={80} height={26} sx={{ borderRadius: 13 }} /><Skeleton width={80} height={26} sx={{ borderRadius: 13 }} /></Stack>
                            </Stack>
                          </Card>
                        ))}
                      </Stack>
                    )}

                    {/* Empty state */}
                    {!isAccessing && records.length === 0 && (
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, py: 8, border: '1.5px dashed rgba(255,255,255,0.08)', borderRadius: 2, background: 'rgba(0,0,0,0.1)' }}>
                        <Avatar sx={{ width: 52, height: 52, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '1.5rem' }}>🔒</Avatar>
                        <Typography color="text.secondary" sx={{ fontSize: '0.875rem' }}>Records locked — consent required</Typography>
                        <Typography color="text.disabled" sx={{ fontSize: '0.78rem' }}>Submit an active token or use Emergency Override</Typography>
                      </Box>
                    )}

                    {/* Filter empty */}
                    {!isAccessing && records.length > 0 && filteredRecords.length === 0 && (
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 6, border: '1.5px dashed rgba(255,255,255,0.08)', borderRadius: 2 }}>
                        <Typography color="text.secondary" sx={{ fontSize: '0.875rem' }}>No records match this filter</Typography>
                      </Box>
                    )}

                    {/* Timeline */}
                    {!isAccessing && filteredRecords.length > 0 && (
                      <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* Vertical line */}
                        <Box sx={{ position: 'absolute', top: 0, left: 17, width: 2, height: '100%', background: 'linear-gradient(180deg,rgba(25,118,210,0.3),rgba(139,92,246,0.1),transparent)' }} />

                        {filteredRecords.map((rec, idx) => {
                          const isLocal    = doctorUser && rec.hospitalId === doctorUser.hospitalId;
                          const isUpload   = rec.hospitalId === 'PATIENT_UPLOAD';
                          const accentColor = isUpload ? '#10b981' : isLocal ? '#1976d2' : '#8b5cf6';
                          const badgeLabel  = isUpload ? '📱 Patient Upload' : rec.hospitalId === 'HOSPITAL_A' ? '🏥 Apex General' : '🏥 City Clinic';
                          const badgeSx     = isUpload
                            ? { background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)' }
                            : isLocal
                            ? { background: 'rgba(25,118,210,0.1)', color: '#42a5f5', border: '1px solid rgba(25,118,210,0.25)' }
                            : { background: 'rgba(139,92,246,0.1)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.25)' };

                          return (
                            <Box key={rec._id} sx={{ pl: 5.5, position: 'relative',
                              animation: 'slideIn 0.4s ease both', animationDelay: `${idx * 60}ms`,
                              '@keyframes slideIn': { from: { opacity: 0, transform: 'translateX(-12px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
                            }}>
                              {/* Timeline dot */}
                              <Box sx={{ position: 'absolute', left: 12, top: 20, width: 12, height: 12, borderRadius: '50%', background: '#0f1623', border: `2.5px solid ${accentColor}`, zIndex: 2, transition: 'transform 0.2s' }} />

                              <Card sx={{
                                borderLeft: `3px solid ${accentColor}`,
                                background: 'rgba(15,22,35,0.9)',
                                transition: 'all 0.2s ease',
                                '&:hover': { transform: 'translateX(4px)', boxShadow: '0 6px 24px rgba(0,0,0,0.4)' },
                              }}>
                                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: 'text.disabled' }}>{rec.date}</Typography>
                                    <Chip label={badgeLabel} size="small" sx={{ ...badgeSx, fontSize: '0.68rem', fontWeight: 700, height: 20 }} />
                                  </Stack>

                                  <Typography variant="h6" sx={{ fontSize: '1rem', mb: 1.5, fontWeight: 700, letterSpacing: '-0.2px' }}>{rec.diagnosis}</Typography>

                                  {/* Medications */}
                                  <Box mb={rec.allergies?.length > 0 ? 1.5 : 0}>
                                    <SectionLabel>Prescribed Medications</SectionLabel>
                                    <Stack direction="row" flexWrap="wrap" gap={0.75}>
                                      {rec.medications?.length > 0
                                        ? rec.medications.map((med, i) => (
                                            <Chip key={i} icon={<MedicationIcon sx={{ fontSize: '12px !important' }} />} label={med} size="small"
                                              sx={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'text.primary' }} />
                                          ))
                                        : <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled', fontStyle: 'italic' }}>No medications prescribed</Typography>
                                      }
                                    </Stack>
                                  </Box>

                                  {/* Allergies */}
                                  {rec.allergies?.length > 0 && (
                                    <Box mb={rec.attachmentName ? 1.5 : 0}>
                                      <SectionLabel>Allergy Notes</SectionLabel>
                                      <Stack direction="row" flexWrap="wrap" gap={0.75}>
                                        {rec.allergies.map((alg, i) => (
                                          <Chip key={i} icon={<WarningAmberIcon sx={{ fontSize: '12px !important', color: '#ef4444 !important' }} />} label={alg} size="small"
                                            sx={{ fontSize: '0.7rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }} />
                                        ))}
                                      </Stack>
                                    </Box>
                                  )}

                                  {/* Attachment */}
                                  {rec.attachmentName && (
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 1.5, px: 1.5, py: 1, mt: 1.5 }}>
                                      <Stack direction="row" alignItems="center" spacing={1}>
                                        <AttachFileIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                                        <Typography sx={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'text.secondary' }}>{rec.attachmentName}</Typography>
                                      </Stack>
                                      <Button component="a" href={rec.attachmentUrl} target="_blank" rel="noreferrer" size="small" variant="outlined"
                                        sx={{ fontSize: '0.7rem', py: 0.25, borderColor: 'rgba(25,118,210,0.3)', color: 'primary.light', '&:hover': { background: 'rgba(25,118,210,0.1)' } }}>
                                        Open 📥
                                      </Button>
                                    </Box>
                                  )}
                                </CardContent>
                              </Card>
                            </Box>
                          );
                        })}
                      </Box>
                    )}
                  </Box>
                </>
              )}
            </Paper>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
