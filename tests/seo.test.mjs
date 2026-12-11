import assert from 'node:assert/strict'
import { test } from 'node:test'
import { faqFromBody } from '../lib/faq.ts'

const p = (text, style = 'normal') => ({ _type: 'block', style, children: [{ _type: 'span', text, marks: [] }] })
const qa = (q, a) => ({ _type: 'block', style: 'normal', children: [{ _type: 'span', text: q, marks: ['strong'] }, { _type: 'span', text: ` ${a}`, marks: [] }] })

test('bold questions under an FAQ heading become question-answer pairs', () => {
  const body = [p('Intro'), p('Frequently Asked Questions', 'h2'), qa('Is SpaceX profitable?', 'Not overall.'), qa('How much did it raise?', 'About $75B.'), p('Sources', 'h2'), qa('Not a question?', 'x')]
  assert.deepEqual(faqFromBody(body), [
    { question: 'Is SpaceX profitable?', answer: 'Not overall.' },
    { question: 'How much did it raise?', answer: 'About $75B.' },
  ])
})

test('question subheadings work too, with answers over several paragraphs', () => {
  const body = [p('FAQ', 'h2'), p('What is UPI?', 'h3'), p('A payment system.'), p('Run by NPCI.'), p('Who pays fees?', 'h3'), p('Mostly nobody.')]
  assert.deepEqual(faqFromBody(body), [
    { question: 'What is UPI?', answer: 'A payment system. Run by NPCI.' },
    { question: 'Who pays fees?', answer: 'Mostly nobody.' },
  ])
})

test('articles without an FAQ section give nothing', () => {
  assert.deepEqual(faqFromBody([p('Hello'), qa('Why?', 'Because.')]), [])
  assert.deepEqual(faqFromBody(undefined), [])
})

import { cleanBody } from '../lib/cleanBody.ts'

const tx = (b) => b.children.map((c) => c.text).join('')
const bold = (text) => ({ _type: 'block', style: 'normal', children: [{ _type: 'span', text, marks: ['strong'] }] })

test('article cleanup: drops repeated title, empty lines and source tags', () => {
  const body = [bold('My Title: The Story'), p('Intro.'), bold('Revenue was $9B.'), p('SEC+1'), p(''), p('Next.'), p('Equinix, Inc.'), p(''), p('After.')]
  assert.deepEqual(cleanBody(body, 'My Title: The Story').map(tx), ['Intro.', 'Revenue was $9B.', 'Next.', 'After.'])
})

test('article cleanup: short lines after a colon become a bullet list', () => {
  const body = [p('A data centre needs:'), p('GPUs.'), p('Servers and memory.'), p('Cooling systems.'), p('These requirements create demand.'), p('Done.')]
  const out = cleanBody(body)
  assert.deepEqual(out.map((b) => b.listItem ?? '-'), ['-', 'bullet', 'bullet', 'bullet', '-', '-'])
})

test('article cleanup: one line or long lines after a colon stay paragraphs', () => {
  const long = 'This is a long explanation that keeps going well past what a list item would normally ever contain here.'
  assert.equal(cleanBody([p('Note:'), p('Only one.'), p(long)]).filter((b) => b.listItem).length, 0)
  assert.equal(cleanBody([p('Steps:'), bold('Step 1: Buy.'), p('Text.')]).filter((b) => b.listItem).length, 0)
})

test('article cleanup: labels and bold lead-ins get their own style', () => {
  const out = cleanBody([p('BUSINESS MODEL: HARDWARE SALES'), p('Body.'), bold('Step 1: The cloud provider invests.'), p('It buys GPUs.')])
  assert.deepEqual(out.map((b) => b.style), ['kicker', 'normal', 'leadIn', 'normal'])
})

import { sectionHeadings, slugify, withoutNumber } from '../lib/headings.ts'

test('section links: one per H2, numbers stripped, ids unique and readable', () => {
  const h = (text, key) => ({ _type: 'block', _key: key, style: 'h2', children: [{ text }] })
  const out = sectionHeadings([h('1. The AI data centre business', 'a'), p('x'), h('Risks & rewards', 'b'), h('Risks & rewards', 'c'), { ...h('Sub', 'd'), style: 'h3' }])
  assert.deepEqual(out, [
    { key: 'a', id: 'the-ai-data-centre-business', label: 'The AI data centre business' },
    { key: 'b', id: 'risks-and-rewards', label: 'Risks & rewards' },
    { key: 'c', id: 'risks-and-rewards-2', label: 'Risks & rewards' },
  ])
  assert.equal(withoutNumber('10. What comes next?'), 'What comes next?')
  assert.equal(slugify('Wero vs UPI: ₹314 lakh crore'), 'wero-vs-upi-314-lakh-crore')
})

test('section links: long headings are cut at a whole word', () => {
  const id = slugify('Infrastructure suppliers: Selling the systems that keep data centres running')
  assert.equal(id, 'infrastructure-suppliers-selling-the-systems-that-keep-data')
  assert.ok(id.length <= 64)
})
