import { readFileSync } from 'fs';
import { parseFlowMarkdown } from '../lib/markdown-parser';

const markdownPath = 'flows/pension-application.md';
const markdownContent = readFileSync(markdownPath, 'utf-8');

console.log('Parsing Markdown file:', markdownPath);
console.log('---');

const flowConfig = parseFlowMarkdown(markdownContent);

console.log('Parsed Flow Config:');
console.log(JSON.stringify(flowConfig, null, 2));