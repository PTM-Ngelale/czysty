'use client'

import { createContext, useContext } from 'react'
import type { Plans } from './commerce'

const PlansContext = createContext<Plans>({ plans: [], maxMonths: 3 })

export const PlansProvider = PlansContext.Provider
export const usePlans = () => useContext(PlansContext)
