'use client'

import { NextStudio } from 'next-sanity/studio'
import config from '@/sanity.config'

export function Studio() {
  // The id is used in globals.css to match the page colours to the Studio's light/dark setting.
  return (
    <div id="studio-root">
      <NextStudio config={config} />
    </div>
  )
}
