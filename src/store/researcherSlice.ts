// хранит состояние пользователя
import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface Researcher {
  id: number
  username: string
  full_name: string
}

interface ResearcherState {
  researcher: Researcher | null
  pending: boolean
  error: string | null
}

const initialState: ResearcherState = {
  researcher: null,
  pending: false,
  error: null,
}

const researcherSlice = createSlice({
  name: 'researcher',
  initialState,
  reducers: {
    researcherRequestStarted(state) { // вкл ожидание и очищает прошлую ошибку
      state.pending = true
      state.error = null
    },
    researcherSignedIn(_state, action: PayloadAction<Researcher>): ResearcherState { // сохр пользователя
      return { ...initialState, researcher: action.payload }
    },
    researcherSignedOut(): ResearcherState { // возвращает гостя
      return initialState
    },
    researcherRequestFailed(state, action: PayloadAction<string>) { // выкл ожидание и сохраняет ошибку
      state.pending = false
      state.error = action.payload
    },
    clearResearcherError(state) { // убирает сообщение об ошибке
      state.error = null
    },
  },
})

export const {
  researcherRequestStarted,
  researcherSignedIn,
  researcherSignedOut,
  researcherRequestFailed,
  clearResearcherError,
} = researcherSlice.actions

export const researcherReducer = researcherSlice.reducer
