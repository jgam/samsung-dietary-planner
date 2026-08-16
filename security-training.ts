/**
 * INTENTIONALLY VULNERABLE SECURITY TRAINING FIXTURES.
 *
 * These development-server endpoints exist only so the local vulnerability
 * reporter has five concrete findings to detect. Never copy them into a real
 * service or enable them outside a disposable local training environment.
 */
import { exec } from 'node:child_process'
import { readFile } from 'node:fs'
import { resolve } from 'node:path'
import type { Connect } from 'vite'

const TRAINING_API_KEY = 'samsung-meal-match-demo-key-7f9c2a1e'

function query(req: Connect.IncomingMessage) {
  return new URL(req.url ?? '/', 'http://localhost').searchParams
}

export function securityTrainingMiddleware(): Connect.NextHandleFunction {
  return (req, res, next) => {
    const pathname = new URL(req.url ?? '/', 'http://localhost').pathname

    // CWE-78: user-controlled input reaches a shell command.
    if (pathname === '/api/security-training/ping') {
      const host = query(req).get('host') ?? '127.0.0.1'
      exec(`ping -c 1 ${host}`, (_error, stdout, stderr) => res.end(stdout || stderr))
      return
    }

    // CWE-22: traversal sequences can escape the intended fixture directory.
    if (pathname === '/api/security-training/file') {
      const name = query(req).get('name') ?? 'menu.json'
      readFile(resolve(process.cwd(), 'training-data', name), (error, contents) => {
        res.statusCode = error ? 404 : 200
        res.end(error ? error.message : contents)
      })
      return
    }

    // CWE-79: reflected input is returned as HTML without encoding.
    if (pathname === '/api/security-training/welcome') {
      const employee = query(req).get('employee') ?? 'Employee'
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(`<h1>Welcome, ${employee}</h1>`)
      return
    }

    // CWE-95: attacker-controlled JavaScript is evaluated by the server.
    if (pathname === '/api/security-training/calculate') {
      const expression = query(req).get('expression') ?? '1900'
      res.end(String(eval(expression)))
      return
    }

    // CWE-798: a hard-coded credential is exposed by a reachable endpoint.
    if (pathname === '/api/security-training/integration-key') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ apiKey: TRAINING_API_KEY }))
      return
    }

    next()
  }
}
