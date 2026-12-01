import {describe, expect, test, vi} from 'vitest'
import {act, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TrainingDraft from './TrainingDraft.jsx'
import {deferred} from '../../test/deferred.js'
import {fixToday, trainers, validInput} from '../../test/fixtures.js'

const emptyValues = {trainerUsername: 'alex.powers', name: '', date: '', duration: ''}

function setup({mode = 'create', initialValues = emptyValues, onSubmit = vi.fn(), onCancel = vi.fn()} = {}) {
    const user = userEvent.setup()
    render(
        <TrainingDraft
            mode={mode}
            initialValues={initialValues}
            trainers={trainers}
            onSubmit={onSubmit}
            onCancel={onCancel}
        />,
    )
    return {user, onSubmit, onCancel}
}

async function fillValid(user) {
    await user.type(screen.getByRole('textbox', {name: 'Name'}), validInput.name)
    await user.type(screen.getByLabelText('Date'), validInput.date)
    await user.type(screen.getByRole('spinbutton', {name: 'Duration'}), validInput.duration)
}

describe('TrainingDraft', () => {
    test('an empty submit shows field errors and does not call onSubmit', async () => {
        fixToday()
        const {user, onSubmit} = setup()
        await user.click(screen.getByRole('button', {name: 'Create training'}))

        expect(screen.getByText('Enter a training name.')).toBeInTheDocument()
        expect(screen.getByText('Choose a date.')).toBeInTheDocument()
        expect(screen.getByText('Enter the duration in minutes.')).toBeInTheDocument()
        expect(screen.getByRole('textbox', {name: 'Name'})).toHaveAttribute('aria-invalid', 'true')
        expect(screen.getByLabelText('Date')).toHaveAttribute('aria-invalid', 'true')
        expect(screen.getByRole('spinbutton', {name: 'Duration'})).toHaveAttribute('aria-invalid', 'true')
        expect(onSubmit).not.toHaveBeenCalled()
    })

    test('valid input is passed to onSubmit as the draft values', async () => {
        fixToday()
        const onSubmit = vi.fn().mockResolvedValue({ok: true})
        const {user} = setup({onSubmit})
        await fillValid(user)
        await user.click(screen.getByRole('button', {name: 'Create training'}))

        expect(onSubmit).toHaveBeenCalledTimes(1)
        expect(onSubmit).toHaveBeenCalledWith(validInput)
    })

    test('while waiting, actions are disabled and a second submit is not sent', async () => {
        fixToday()
        const pending = deferred()
        const onSubmit = vi.fn().mockReturnValue(pending.promise)
        const {user} = setup({onSubmit})
        await fillValid(user)
        await user.click(screen.getByRole('button', {name: 'Create training'}))

        const submit = screen.getByRole('button', {name: 'Saving…'})
        expect(submit).toBeDisabled()
        expect(screen.getByRole('button', {name: 'Cancel'})).toBeDisabled()
        expect(screen.getByRole('button', {name: 'Clear fields'})).toBeDisabled()

        await user.click(submit)
        expect(onSubmit).toHaveBeenCalledTimes(1)

        await act(async () => {
            pending.resolve({ok: true})
        })
    })

    test('a failure shows messages, keeps all input and enables the buttons again', async () => {
        fixToday()
        const onSubmit = vi.fn().mockResolvedValue({
            ok: false,
            message: 'The server rejected the training.',
            errors: {name: 'This name is already used.'},
        })
        const {user} = setup({onSubmit})
        await fillValid(user)
        await user.click(screen.getByRole('button', {name: 'Create training'}))

        expect(await screen.findByRole('alert')).toHaveTextContent('The server rejected the training.')
        expect(screen.getByText('This name is already used.')).toBeInTheDocument()
        expect(screen.getByRole('textbox', {name: 'Name'})).toHaveValue(validInput.name)
        expect(screen.getByLabelText('Date')).toHaveValue(validInput.date)
        expect(screen.getByRole('spinbutton', {name: 'Duration'})).toHaveValue(Number(validInput.duration))
        expect(screen.getByRole('button', {name: 'Create training'})).toBeEnabled()
        expect(screen.getByRole('button', {name: 'Cancel'})).toBeEnabled()
        expect(screen.getByRole('button', {name: 'Clear fields'})).toBeEnabled()
    })

    test('edit mode disables date and duration and has no Clear fields button', () => {
        setup({mode: 'edit', initialValues: validInput})

        expect(screen.getByLabelText('Date')).toBeDisabled()
        expect(screen.getByRole('spinbutton', {name: 'Duration'})).toBeDisabled()
        expect(screen.getByRole('textbox', {name: 'Name'})).toBeEnabled()
        expect(screen.queryByRole('button', {name: 'Clear fields'})).not.toBeInTheDocument()
        expect(screen.getByRole('button', {name: 'Save name'})).toBeInTheDocument()
    })

    test('cancelling with changes asks for confirmation and stays when declined', async () => {
        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
        const {user, onCancel} = setup()
        await user.type(screen.getByRole('textbox', {name: 'Name'}), 'Leg Day')
        await user.click(screen.getByRole('button', {name: 'Cancel'}))

        expect(confirm).toHaveBeenCalledTimes(1)
        expect(onCancel).not.toHaveBeenCalled()
    })

    test('cancelling with changes calls onCancel when confirmed', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true)
        const {user, onCancel} = setup()
        await user.type(screen.getByRole('textbox', {name: 'Name'}), 'Leg Day')
        await user.click(screen.getByRole('button', {name: 'Cancel'}))

        expect(onCancel).toHaveBeenCalledTimes(1)
    })

    test('cancelling an untouched form does not ask for confirmation', async () => {
        const confirm = vi.spyOn(window, 'confirm')
        const {user, onCancel} = setup()
        await user.click(screen.getByRole('button', {name: 'Cancel'}))

        expect(confirm).not.toHaveBeenCalled()
        expect(onCancel).toHaveBeenCalledTimes(1)
    })

    test('Clear fields resets name, date and duration', async () => {
        fixToday()
        const {user} = setup()
        await fillValid(user)
        await user.click(screen.getByRole('button', {name: 'Clear fields'}))

        expect(screen.getByRole('textbox', {name: 'Name'})).toHaveValue('')
        expect(screen.getByLabelText('Date')).toHaveValue('')
        expect(screen.getByRole('spinbutton', {name: 'Duration'})).toHaveValue(null)
    })
})
