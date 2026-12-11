import { post } from './post'
import { author } from './author'
import { siteSettings } from './siteSettings'
import { seo } from './seo'
import { divider } from './divider'
import { table, tableRow } from './table'
import { dualCurrencyMetric } from './dualCurrencyMetric'
import { dataPillars } from './dataPillars'
import { cashFlowBreakdown } from './cashFlowBreakdown'

// `code` comes from its plugin in sanity.config.tsx.
export const schemaTypes = [post, author, siteSettings, seo, divider, table, tableRow, dualCurrencyMetric, dataPillars, cashFlowBreakdown]
