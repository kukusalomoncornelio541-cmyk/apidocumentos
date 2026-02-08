
import React, { useState, useEffect, useRef } from 'react';
import { FileSystemItem, PipelineStep, PipelineStepStatus } from './types';
import { 
  FileCode, Terminal, Play, CheckCircle2, 
  AlertCircle, ShieldCheck, Github, 
  Box, Search, Settings, ChevronRight, 
  FileJson, Activity, Bug, Lock, 
  X, RefreshCw
} from 'lucide-react';

const App: React.FC = () => {
  const [activeFile, setActiveFile] = useState(0);
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>(["Proyect Explorer v1.0.0 init...", "Ready for CI/CD run."]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const fileSystem: FileSystemItem[] = [
    {
      name: 'server.js',
      language: 'javascript',
      icon: 'js',
      content: `const express = require('express');
const logger = require('./logger');
const app = express();

// Middleware de logging
app.use((req, res, next) => {
  logger.info(\`\${req.method} \${req.url}\`);
  next();
});

// Endpoint de Salud (SLI Target)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});

// Gestión de Documentos
app.get('/api/documentos', (req, res) => {
  res.json([
    { id: 1, name: 'Reporte_Calidad.pdf', owner: 'Cornelio' },
    { id: 2, name: 'Plan_Financiero.xlsx', owner: 'Cornelio' }
  ]);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(\`API Documentos iniciada en puerto \${PORT}\`);
});`
    },
    {
      name: 'logger.js',
      language: 'javascript',
      icon: 'js',
      content: `// Corrección de Breaking Change detectado en Postmortem
// Antes: Logger.init() -> Ahora: Logger.create()
const pino = require('pino');

const logger = pino({
  level: 'info',
  base: { service: 'api-documentos', author: 'Cornelio Kuku Salomon' }
});

// Exportamos instancia ya configurada para evitar errores de arranque
module.exports = logger;`
    },
    {
      name: 'ci.yml',
      language: 'yaml',
      icon: 'yml',
      content: `name: CI/CD Pipeline for API Documentos
on: [push, pull_request]

jobs:
  quality_gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Linting (ESLint)
        run: npm run lint
      - name: Unit Tests & Coverage
        run: npm test -- --coverage # Mínimo 80% requerido

  security_scan:
    needs: quality_gate
    steps:
      - name: SAST Scan (CodeQL)
        uses: github/codeql-action/analyze@v2
      - name: Docker Trivy Scan
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: 'api-documentos:latest'
          severity: 'CRITICAL,HIGH'`
    },
    {
      name: '.eslintrc.json',
      language: 'json',
      icon: 'json',
      content: `{
  "env": { "node": true, "es2021": true },
  "extends": "eslint:recommended",
  "rules": {
    "no-console": "error",
    "indent": ["error", 2],
    "quotes": ["error", "single"]
  }
}`
    },
    {
      name: 'package.json',
      language: 'json',
      icon: 'json',
      content: `{
  "name": "api-documentos",
  "version": "1.0.0",
  "scripts": {
    "start": "node server.js",
    "test": "jest",
    "lint": "eslint ."
  },
  "dependencies": {
    "express": "^4.18.2",
    "pino": "^8.14.1"
  }
}`
    }
  ];

  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([
    { id: 'lint', name: 'Linting (ESLint)', status: 'idle', logs: [] },
    { id: 'test', name: 'Tests (Jest 85.7%)', status: 'idle', logs: [] },
    { id: 'sast', name: 'SAST CodeQL', status: 'idle', logs: [] },
    { id: 'docker', name: 'Trivy Security Scan', status: 'idle', logs: [] },
    { id: 'deploy', name: 'Deploy to Staging', status: 'idle', logs: [] }
  ]);

  const runPipeline = async () => {
    if (isPipelineRunning) return;
    setIsPipelineRunning(true);
    setTerminalLogs(["Starting Pipeline CI/CD for API Documentos...", "----------------------------------------"]);
    
    // Reset steps
    setPipelineSteps(prev => prev.map(s => ({ ...s, status: 'idle' })));

    const executeStep = async (index: number) => {
      const step = pipelineSteps[index];
      setPipelineSteps(prev => prev.map((s, i) => i === index ? { ...s, status: 'running' } : s));
      
      const logs = [
        `[${step.name}] Running command...`,
        `[${step.name}] Checking dependencies...`,
        `[${step.name}] Analysis in progress...`
      ];

      for (const log of logs) {
        setTerminalLogs(prev => [...prev, log]);
        await new Promise(r => setTimeout(r, 600));
      }

      setPipelineSteps(prev => prev.map((s, i) => i === index ? { ...s, status: 'success' } : s));
      setTerminalLogs(prev => [...prev, `[${step.name}] SUCCESS ✅`]);
    };

    for (let i = 0; i < pipelineSteps.length; i++) {
      await executeStep(i);
      await new Promise(r => setTimeout(r, 400));
    }

    setTerminalLogs(prev => [...prev, "----------------------------------------", "Pipeline Finished: ALL CHECKS PASSED. Deployment Successful."]);
    setIsPipelineRunning(false);
  };

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLogs]);

  return (
    <div className="h-screen bg-[#0d1117] flex flex-col text-slate-300 overflow-hidden font-mono">
      {/* Top Header */}
      <header className="h-12 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1 rounded text-white">
              <Github size={16} />
            </div>
            <span className="text-xs font-bold tracking-tight">api-documentos / ci-cd-master</span>
          </div>
          <div className="h-4 w-px bg-slate-700"></div>
          <div className="flex items-center gap-2 text-emerald-400">
            <Activity size={14} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Health: 200 OK</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-black hidden sm:block">
            Engineered by Cornelio Kuku Salomon
          </div>
          <button 
            onClick={runPipeline}
            disabled={isPipelineRunning}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${isPipelineRunning ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/20'}`}
          >
            {isPipelineRunning ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
            {isPipelineRunning ? 'Running Pipeline...' : 'Run CI/CD'}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Explorer */}
        <aside className="w-64 bg-[#0d1117] border-r border-[#30363d] flex flex-col">
          <div className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-[#30363d] flex justify-between items-center">
            <span>Explorer</span>
            <Search size={12} />
          </div>
          <div className="flex-1 py-2">
            <div className="px-4 py-1 text-[11px] font-bold text-slate-400 flex items-center gap-2 mb-1">
              <ChevronRight size={12} /> API-DOCUMENTOS
            </div>
            {fileSystem.map((file, i) => (
              <button
                key={i}
                onClick={() => setActiveFile(i)}
                className={`w-full flex items-center gap-2 px-8 py-1.5 text-xs transition-colors ${activeFile === i ? 'bg-[#161b22] text-white border-l-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300 hover:bg-[#161b22]'}`}
              >
                {file.icon === 'js' && <FileCode size={14} className="text-amber-400" />}
                {file.icon === 'yml' && <Settings size={14} className="text-indigo-400" />}
                {file.icon === 'json' && <FileJson size={14} className="text-emerald-400" />}
                {file.name}
              </button>
            ))}
          </div>

          <div className="p-4 bg-[#161b22] border-t border-[#30363d]">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Pipeline Status</h4>
            <div className="space-y-3">
              {pipelineSteps.map((step) => (
                <div key={step.id} className="flex items-center justify-between group">
                  <div className="flex items-center gap-2">
                    {step.status === 'success' && <CheckCircle2 size={12} className="text-emerald-500" />}
                    {step.status === 'running' && <RefreshCw size={12} className="text-indigo-500 animate-spin" />}
                    {step.status === 'idle' && <div className="h-3 w-3 rounded-full border border-slate-700"></div>}
                    <span className={`text-[10px] font-medium ${step.status === 'success' ? 'text-slate-300' : 'text-slate-500'}`}>{step.name}</span>
                  </div>
                  {step.status === 'success' && <span className="text-[8px] bg-emerald-900/30 text-emerald-400 px-1 rounded">OK</span>}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Editor Area */}
        <main className="flex-1 flex flex-col bg-[#0d1117]">
          {/* Tabs */}
          <div className="h-9 bg-[#161b22] flex items-center overflow-x-auto no-scrollbar">
            {fileSystem.map((file, i) => (
              <div 
                key={i}
                onClick={() => setActiveFile(i)}
                className={`h-full flex items-center gap-2 px-4 border-r border-[#30363d] cursor-pointer text-xs transition-all ${activeFile === i ? 'bg-[#0d1117] text-white border-t border-t-indigo-500' : 'text-slate-500 hover:bg-[#0d1117]'}`}
              >
                <span className="text-[10px]">{file.name}</span>
                {activeFile === i && <X size={10} className="hover:bg-slate-800 rounded" />}
              </div>
            ))}
          </div>

          {/* Editor Content */}
          <div className="flex-1 p-6 overflow-auto font-mono text-sm leading-relaxed relative">
            <div className="absolute top-6 left-2 w-8 text-right pr-4 text-slate-700 select-none hidden sm:block">
              {fileSystem[activeFile].content.split('\n').map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <pre className="sm:pl-10 text-indigo-100 whitespace-pre-wrap">
              <code>{fileSystem[activeFile].content}</code>
            </pre>
          </div>

          {/* Terminal / Output */}
          <div className="h-48 bg-[#010409] border-t border-[#30363d] flex flex-col">
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#30363d] bg-[#161b22]">
              <div className="flex items-center gap-6">
                <button className="text-[10px] font-bold text-white border-b border-indigo-500 pb-1 flex items-center gap-2">
                  <Terminal size={12} /> TERMINAL
                </button>
                <button className="text-[10px] font-bold text-slate-500 pb-1 flex items-center gap-2 hover:text-slate-300">
                  <Bug size={12} /> OUTPUT
                </button>
              </div>
              <div className="flex gap-4">
                 <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500"></div>
                    <span className="text-[10px] font-bold text-slate-500">LINTER: OK</span>
                 </div>
                 <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500"></div>
                    <span className="text-[10px] font-bold text-slate-500">TESTS: 85.7%</span>
                 </div>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4 text-[11px] font-mono space-y-1">
              {terminalLogs.map((log, i) => (
                <div key={i} className={`${log.includes('SUCCESS') ? 'text-emerald-400 font-bold' : log.includes('error') ? 'text-rose-400' : 'text-slate-400'}`}>
                  <span className="text-slate-600 mr-2">$</span> {log}
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>
          </div>
        </main>

        {/* Right Info Panel */}
        <aside className="w-72 bg-[#161b22] border-l border-[#30363d] p-6 space-y-8 hidden lg:block overflow-auto">
          <div>
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Quality Gate Report</h3>
            <div className="bg-[#0d1117] rounded-xl p-4 border border-[#30363d] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Code Coverage</span>
                <span className="text-sm font-black text-emerald-400">85.7%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[85.7%]"></div>
              </div>
              <p className="text-[10px] text-slate-500 italic">"Supera el umbral mínimo del 80% definido por el equipo DevOps."</p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Security Scan</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-emerald-900/10 border border-emerald-900/30 rounded-xl">
                <Lock size={16} className="text-emerald-500" />
                <div>
                  <p className="text-[10px] font-bold text-white uppercase tracking-wider">Trivy: Zero CVE</p>
                  <p className="text-[10px] text-slate-500">Base: node:20-alpine</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-indigo-900/10 border border-indigo-900/30 rounded-xl">
                <ShieldCheck size={16} className="text-indigo-400" />
                <div>
                  <p className="text-[10px] font-bold text-white uppercase tracking-wider">SAST: Clean</p>
                  <p className="text-[10px] text-slate-500">CodeQL Analysis Passed</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#30363d]">
            <div className="flex items-center gap-3 text-slate-500">
              <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold">CKS</div>
              <div>
                <p className="text-[10px] font-bold text-slate-300">Cornelio K. Salomon</p>
                <p className="text-[9px] uppercase tracking-tighter">Lead Systems Engineer</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Live Status Bar */}
      <footer className="h-6 bg-indigo-600 flex items-center justify-between px-3 text-[10px] text-white font-bold select-none">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 px-2 hover:bg-white/10 transition-colors">
            <Box size={10} /> <span>main*</span>
          </div>
          <div className="flex items-center gap-1 hover:bg-white/10 px-2 transition-colors">
            <Activity size={10} /> <span>Live: Staging</span>
          </div>
        </div>
        <div className="flex items-center gap-4 uppercase tracking-tighter">
          <span>UTF-8</span>
          <span>Node.js v20.x</span>
          <span>Prettier: Active</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
