import {defineConfig,devices} from '@playwright/test';
import {existsSync} from 'node:fs';
const chromiumPath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||(existsSync('/usr/bin/brave-browser')?'/usr/bin/brave-browser':undefined);
export default defineConfig({testDir:'tests/e2e',fullyParallel:false,workers:1,timeout:45000,use:{baseURL:process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:3000',trace:'retain-on-failure',screenshot:'only-on-failure'},projects:[{name:'chromium',use:{...devices['Desktop Chrome'],launchOptions:{executablePath:chromiumPath,args:['--no-sandbox']}}},...(process.env.TEST_CROSS_BROWSER==='1'?[{name:'firefox',use:{...devices['Desktop Firefox']}},{name:'webkit',use:{...devices['Desktop Safari']}}]:[])],reporter:[['list'],['html',{open:'never'}]]});
