import {cpSync, mkdirSync, rmSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

// This branch serves the approved static prototype independently of the React site.
if(process.env.CF_PAGES_BRANCH==='main')throw new Error('Orbit is a preview-only build.')
const out=resolve('dist')
rmSync(out,{force:true,recursive:true})
mkdirSync(out)
cpSync(resolve('orbit'),out,{recursive:true})
writeFileSync(resolve(out,'_headers'),`/*
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-cache
/*.mjs
  Content-Type: text/javascript; charset=utf-8
`)
