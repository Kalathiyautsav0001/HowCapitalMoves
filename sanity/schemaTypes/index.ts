import { post } from './post'
import { author } from './author'
import { siteSettings } from './siteSettings'
import { seo } from './seo'
import { divider } from './divider'
import { dualCurrencyMetric } from './dualCurrencyMetric'
import { dataPillars } from './dataPillars'
import { cashFlowBreakdown } from './cashFlowBreakdown'

// `table` and `code` come from their plugins in sanity.config.ts.
export const schemaTypes = [post, author, siteSettings, seo, divider, dualCurrencyMetric, dataPillars, cashFlowBreakdown]
