import { useEffect, useRef } from 'react'
import Button from 'react-bootstrap/Button'
import Pagination from 'react-bootstrap/Pagination'
import { RemainsCard } from '../components/RemainsCard'
import { RemainsFilter } from '../components/RemainsFilter'
import { useAppDispatch, useAppSelector } from '../store'
import { applyCarbonFilter, deleteRemain, fetchRemainsGrid, REMAINS_PAGE_SIZE, setCarbonValue, setRemainsPage } from '../store/remainsSlice'

export function RemainsGrid() {
  const dispatch = useAppDispatch()
  const researcher = useAppSelector((state) => state.researcher.researcher)
  const { grid, carbonMinimum, carbonValue, page, total } = useAppSelector((state) => state.remains)
  const gridElement = useRef<HTMLDivElement>(null)
  const totalPages = Math.ceil(total / REMAINS_PAGE_SIZE)

  useEffect(() => {
    gridElement.current?.scrollTo(0, 0)
    const request = dispatch(fetchRemainsGrid())
    return () => request.abort()
  }, [dispatch, researcher, carbonMinimum, page])

  function applyFilter(value: number) {
    dispatch(applyCarbonFilter(value))
    if (page === 1 && carbonMinimum === value) void dispatch(fetchRemainsGrid())
  }

  async function removeRemain(id: number) {
    const result = await dispatch(deleteRemain(id))
    if (deleteRemain.fulfilled.match(result)) void dispatch(fetchRemainsGrid())
  }

  return (
    <main className={totalPages > 1 ? 'remains-grid-page has-pagination' : 'remains-grid-page'}>
      <header className="remains-heading">
        <h1>Типы органических<br />останков</h1>
      </header>
      <RemainsFilter
        carbonMinimum={carbonMinimum}
        carbonValue={carbonValue}
        onChange={(value) => dispatch(setCarbonValue(value))}
        onApply={applyFilter}
      />
      <div className="remains-grid" ref={gridElement}>
        {grid.error ? (
          <div className="remains-empty" role="alert">
            <p>{grid.error}</p>
            <Button onClick={() => dispatch(fetchRemainsGrid())}>Повторить</Button>
          </div>
        ) : (
          <>
            {grid.loaded && (
              <span className="visually-hidden" aria-live="polite">Найдено образцов: {total}</span>
            )}
            {grid.data.map((remain) => (
              <RemainsCard
                key={remain.id}
                remain={remain}
                onDelete={researcher && remain.is_mine ? () => void removeRemain(remain.id) : undefined}
              />
            ))}
            {grid.loaded && grid.data.length === 0 && (
              <div className="remains-empty">
                <h2>Нет подходящих образцов</h2>
                <p>Уменьшите содержание C-14 или сбросьте фильтр.</p>
              </div>
            )}
          </>
        )}
      </div>
      {totalPages > 1 && (
        <nav className="remains-pagination" aria-label="Страницы каталога">
          <Pagination size="sm">
            <Pagination.First aria-label="Первая страница" disabled={page === 1} onClick={() => dispatch(setRemainsPage(1))} />
            <Pagination.Prev aria-label="Предыдущая страница" disabled={page === 1} onClick={() => dispatch(setRemainsPage(page - 1))} />
            <Pagination.Item active>{page.toLocaleString('ru-RU')} из {totalPages.toLocaleString('ru-RU')}</Pagination.Item>
            <Pagination.Next aria-label="Следующая страница" disabled={page === totalPages} onClick={() => dispatch(setRemainsPage(page + 1))} />
            <Pagination.Last aria-label="Последняя страница" disabled={page === totalPages} onClick={() => dispatch(setRemainsPage(totalPages))} />
          </Pagination>
        </nav>
      )}
    </main>
  )
}
