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
