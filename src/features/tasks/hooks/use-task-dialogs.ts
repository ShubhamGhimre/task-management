import { useCallback, useReducer } from 'react'
import type { Task, TaskWithAssignee } from '../types'

export interface TaskDialogsState {
  detailOpen: boolean
  viewingTask: TaskWithAssignee | null
  formOpen: boolean
  hasLoadedForm: boolean
  formSession: number
  formMode: 'create' | 'edit'
  editingTask: Task | null
  deleteOpen: boolean
  deletingTask: TaskWithAssignee | null
}

type TaskDialogsAction =
  | { type: 'OPEN_VIEW'; task: TaskWithAssignee }
  | { type: 'SET_DETAIL_OPEN'; open: boolean }
  | { type: 'OPEN_CREATE' }
  | { type: 'OPEN_EDIT'; task: TaskWithAssignee }
  | { type: 'SET_FORM_OPEN'; open: boolean }
  | { type: 'OPEN_DELETE'; task: TaskWithAssignee }
  | { type: 'SET_DELETE_OPEN'; open: boolean }

const INITIAL_STATE: TaskDialogsState = {
  detailOpen: false,
  viewingTask: null,
  formOpen: false,
  hasLoadedForm: false,
  formSession: 0,
  formMode: 'create',
  editingTask: null,
  deleteOpen: false,
  deletingTask: null,
}

function taskDialogsReducer(
  state: TaskDialogsState,
  action: TaskDialogsAction,
): TaskDialogsState {
  switch (action.type) {
    case 'OPEN_VIEW':
      return {
        ...state,
        viewingTask: action.task,
        detailOpen: true,
      }
    case 'SET_DETAIL_OPEN':
      return {
        ...state,
        detailOpen: action.open,
      }
    case 'OPEN_CREATE':
      return {
        ...state,
        formMode: 'create',
        editingTask: null,
        formOpen: true,
        hasLoadedForm: true,
        formSession: state.formSession + 1,
      }
    case 'OPEN_EDIT':
      return {
        ...state,
        formMode: 'edit',
        editingTask: action.task,
        formOpen: true,
        hasLoadedForm: true,
        formSession: state.formSession + 1,
      }
    case 'SET_FORM_OPEN':
      return {
        ...state,
        formOpen: action.open,
      }
    case 'OPEN_DELETE':
      return {
        ...state,
        deletingTask: action.task,
        deleteOpen: true,
      }
    case 'SET_DELETE_OPEN':
      return {
        ...state,
        deleteOpen: action.open,
      }
  }
}

/**
 * Centralizes create, edit, view, and delete dialog state with stable dispatchers
 * so opening or closing dialogs never invalidates memoized row/table callbacks.
 */
export function useTaskDialogs() {
  const [state, dispatch] = useReducer(taskDialogsReducer, INITIAL_STATE)

  const openView = useCallback((task: TaskWithAssignee) => {
    dispatch({ type: 'OPEN_VIEW', task })
  }, [])

  const setDetailOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_DETAIL_OPEN', open })
  }, [])

  const openCreate = useCallback(() => {
    dispatch({ type: 'OPEN_CREATE' })
  }, [])

  const openEdit = useCallback((task: TaskWithAssignee) => {
    dispatch({ type: 'OPEN_EDIT', task })
  }, [])

  const setFormOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_FORM_OPEN', open })
  }, [])

  const openDelete = useCallback((task: TaskWithAssignee) => {
    dispatch({ type: 'OPEN_DELETE', task })
  }, [])

  const setDeleteOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_DELETE_OPEN', open })
  }, [])

  return {
    state,
    openView,
    setDetailOpen,
    openCreate,
    openEdit,
    setFormOpen,
    openDelete,
    setDeleteOpen,
  }
}
