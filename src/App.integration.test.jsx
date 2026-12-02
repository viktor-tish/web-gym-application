import {beforeEach, describe, expect, test, vi} from 'vitest'
import {act, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {authService, profileService, trainingService} from './services/index.js'
import ServiceError from './services/ServiceError.js'
import {renderApp} from './test/renderApp.jsx'
import {deferred} from './test/deferred.js'
import {fitness, fixToday, items, makeToken, profile, toDetails, trainers, validInput} from './test/fixtures.js'

vi.mock('./services/index.js', () => ({
    authService: {login: vi.fn(), logout: vi.fn(), register: vi.fn(), changePassword: vi.fn()},
    trainingService: {
        getAll: vi.fn(),
        getById: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
        canDelete: vi.fn(),
    },
    profileService: {get: vi.fn(), getNotAssignedTrainers: vi.fn(), update: vi.fn(), setTrainers: vi.fn()},
}))

let details

function signIn(options) {
    sessionStorage.setItem('gymapp.token', makeToken(options))
}

function location() {
    return screen.getByTestId('location').textContent
}

function mainNavigation() {
    return within(screen.getByRole('navigation', {name: 'Main navigation'}))
}

async function openTrainersFromMenu(user) {
    await user.click(mainNavigation().getByRole('link', {name: 'Trainers'}))
    await waitFor(() => expect(location()).toBe('/trainers'))
}

async function fillNewTraining(user) {
    await user.type(await screen.findByRole('textbox', {name: 'Name'}), validInput.name)
    await user.type(screen.getByLabelText('Date'), validInput.date)
    await user.type(screen.getByRole('spinbutton', {name: 'Duration'}), validInput.duration)
}

function createdTraining() {
    return toDetails({
        id: 't-new',
        name: validInput.name,
        date: validInput.date,
        type: fitness,
        duration: Number(validInput.duration),
        trainerUsername: validInput.trainerUsername,
    })
}

beforeEach(() => {
    fixToday()
    signIn()
    details = Object.fromEntries(items.map((item) => [item.id, toDetails(item)]))

    authService.login.mockResolvedValue({token: makeToken()})
    authService.logout.mockResolvedValue(undefined)
    authService.changePassword.mockResolvedValue(undefined)
    profileService.get.mockResolvedValue(profile)
    profileService.getNotAssignedTrainers.mockResolvedValue([])
    trainingService.canDelete.mockReturnValue(true)
    trainingService.getAll.mockResolvedValue(items)
    trainingService.getById.mockImplementation(async (id) => {
        if (!details[id]) {
            throw new ServiceError('NOT_FOUND', 'The training was not found.')
        }
        return details[id]
    })
    trainingService.update.mockImplementation(async (id, input) => {
        details[id] = {...details[id], name: input.name}
        return details[id]
    })
    trainingService.delete.mockResolvedValue(undefined)
})

describe('access', () => {
    test('a protected address without a session leads to login and back after signing in', async () => {
        sessionStorage.clear()
        const user = userEvent.setup()
        renderApp('/trainings')

        expect(await screen.findByRole('heading', {name: 'Sign in'})).toBeInTheDocument()
        expect(location()).toBe('/login')

        await user.type(screen.getByLabelText('Username'), 'john.smith')
        await user.type(screen.getByLabelText('Password'), 'password123')
        await user.click(screen.getByRole('button', {name: 'Sign in'}))

        expect(await screen.findByRole('heading', {name: 'My Trainings'})).toBeInTheDocument()
        expect(authService.login).toHaveBeenCalledWith({username: 'john.smith', password: 'password123'})
        expect(location()).toBe('/trainings')
        expect(await screen.findByRole('link', {name: 'Morning Run'})).toBeInTheDocument()
    })

    test('a trainer account sees the trainer menu and cannot open trainee pages', async () => {
        signIn({sub: 'alex.powers', role: 'TRAINER'})
        trainingService.getAll.mockResolvedValue([])
        renderApp('/trainers')

        await waitFor(() => expect(location()).toBe('/'))
        expect(mainNavigation().getByRole('link', {name: 'Trainings'})).toBeInTheDocument()
        expect(mainNavigation().queryByRole('link', {name: 'Trainers'})).not.toBeInTheDocument()
    })

    test('an unknown address shows the not found page', async () => {
        renderApp('/unknown')
        expect(await screen.findByRole('heading', {name: 'Page not found'})).toBeInTheDocument()
    })
})

describe('trainings list', () => {
    test('shows loading, then an error with Retry, then data after retrying', async () => {
        const first = deferred()
        trainingService.getAll.mockReturnValueOnce(first.promise)
        const user = userEvent.setup()
        renderApp('/trainings')

        expect(await screen.findByText('Loading trainings…')).toBeInTheDocument()

        await act(async () => {
            first.reject(new ServiceError('SERVER', 'The server is down.'))
        })
        expect(await screen.findByRole('alert')).toHaveTextContent('Could not load trainings. The server is down.')

        await user.click(screen.getByRole('button', {name: 'Retry'}))

        expect(await screen.findByRole('link', {name: 'Morning Run'})).toBeInTheDocument()
        expect(trainingService.getAll).toHaveBeenCalledTimes(2)
    })

    test('an empty collection invites to choose a trainer', async () => {
        trainingService.getAll.mockResolvedValue([])
        renderApp('/trainings')

        expect(await screen.findByText('You have no trainings yet. Choose a trainer to plan the first one.')).toBeInTheDocument()
        expect(screen.getByRole('link', {name: 'Choose a trainer'})).toHaveAttribute('href', '/trainers')
    })

    test('filters without matches show a different message than an empty collection', async () => {
        const user = userEvent.setup()
        renderApp('/trainings')

        await user.type(await screen.findByLabelText('Search by name'), 'nothing like this')

        expect(await screen.findByText('No trainings match the filters.')).toBeInTheDocument()
        expect(screen.queryByText(/You have no trainings yet/)).not.toBeInTheDocument()
        expect(location()).toBe('/trainings?q=nothing+like+this')
    })
})

describe('creating a training', () => {
    test('an invalid submit does not call create', async () => {
        const user = userEvent.setup()
        renderApp('/trainings/new?trainer=alex.powers')

        await user.click(await screen.findByRole('button', {name: 'Create training'}))

        expect(screen.getByText('Enter a training name.')).toBeInTheDocument()
        expect(trainingService.create).not.toHaveBeenCalled()
    })

    test('a valid submit waits, then opens the details of the returned id', async () => {
        const pending = deferred()
        trainingService.create.mockReturnValue(pending.promise)
        const user = userEvent.setup()
        renderApp('/trainings/new?trainer=alex.powers')

        await fillNewTraining(user)
        await user.click(screen.getByRole('button', {name: 'Create training'}))

        expect(screen.getByRole('button', {name: 'Saving…'})).toBeDisabled()
        expect(trainingService.create).toHaveBeenCalledWith({
            trainerUsername: 'alex.powers',
            name: 'Leg Day',
            date: '2026-12-15',
            duration: 60,
        })
        expect(location()).toBe('/trainings/new?trainer=alex.powers')

        const created = createdTraining()
        details['t-new'] = created
        await act(async () => {
            pending.resolve(created)
        })

        expect(await screen.findByRole('heading', {name: 'Leg Day'})).toBeInTheDocument()
        expect(location()).toBe('/trainings/t-new')
        expect(trainingService.getById).toHaveBeenCalledWith('t-new', expect.anything())
        expect(screen.getByText('Training «Leg Day» was created.')).toBeInTheDocument()
    })

    test('a failure keeps the input and the address', async () => {
        trainingService.create.mockRejectedValue(new ServiceError('SERVER', 'The server rejected the training.'))
        const user = userEvent.setup()
        renderApp('/trainings/new?trainer=alex.powers')

        await fillNewTraining(user)
        await user.click(screen.getByRole('button', {name: 'Create training'}))

        expect(await screen.findByRole('alert')).toHaveTextContent('The server rejected the training.')
        expect(screen.getByRole('textbox', {name: 'Name'})).toHaveValue('Leg Day')
        expect(screen.getByLabelText('Date')).toHaveValue('2026-12-15')
        expect(screen.getByRole('spinbutton', {name: 'Duration'})).toHaveValue(60)
        expect(screen.getByRole('button', {name: 'Create training'})).toBeEnabled()
        expect(location()).toBe('/trainings/new?trainer=alex.powers')
    })
})

describe('editing a training', () => {
    test('renaming keeps the id and updates details and the list', async () => {
        const user = userEvent.setup()
        renderApp('/trainings/t1/edit')

        const name = await screen.findByRole('textbox', {name: 'Name'})
        await user.clear(name)
        await user.type(name, 'Morning Run Plus')
        await user.click(screen.getByRole('button', {name: 'Save name'}))

        expect(await screen.findByRole('heading', {name: 'Morning Run Plus'})).toBeInTheDocument()
        expect(location()).toBe('/trainings/t1')
        expect(trainingService.update).toHaveBeenCalledWith('t1', expect.objectContaining({name: 'Morning Run Plus'}))

        await user.click(screen.getByRole('link', {name: '← Back to trainings'}))

        expect(await screen.findByRole('link', {name: 'Morning Run Plus'})).toBeInTheDocument()
        expect(screen.queryByRole('link', {name: 'Morning Run'})).not.toBeInTheDocument()
    })
})

describe('deleting a training', () => {
    function cardOf(name) {
        return within(screen.getByRole('link', {name}).closest('article'))
    }

    test('declining the confirmation does not call the service', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(false)
        const user = userEvent.setup()
        renderApp('/trainings')

        await screen.findByRole('link', {name: 'Morning Run'})
        await user.click(cardOf('Morning Run').getByRole('button', {name: 'Delete'}))

        expect(trainingService.delete).not.toHaveBeenCalled()
        expect(screen.getByRole('link', {name: 'Morning Run'})).toBeInTheDocument()
    })

    test('confirming removes the training and shows a message', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true)
        const user = userEvent.setup()
        renderApp('/trainings')

        await screen.findByRole('link', {name: 'Morning Run'})
        await user.click(cardOf('Morning Run').getByRole('button', {name: 'Delete'}))

        await waitFor(() => expect(screen.queryByRole('link', {name: 'Morning Run'})).not.toBeInTheDocument())
        expect(trainingService.delete).toHaveBeenCalledWith('t1')
        expect(screen.getByText('Training «Morning Run» was deleted.')).toBeInTheDocument()
        expect(screen.getByRole('link', {name: 'Evening Yoga'})).toBeInTheDocument()
    })

    test('a failure keeps the training and explains why', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true)
        trainingService.delete.mockRejectedValue(new ServiceError('SERVER', 'The server is down.'))
        const user = userEvent.setup()
        renderApp('/trainings')

        await screen.findByRole('link', {name: 'Morning Run'})
        await user.click(cardOf('Morning Run').getByRole('button', {name: 'Delete'}))

        expect(await screen.findByRole('alert')).toHaveTextContent('was not deleted. The server is down.')
        expect(screen.getByRole('link', {name: 'Morning Run'})).toBeInTheDocument()
    })

    test('Delete is not offered when the source does not allow it', async () => {
        trainingService.canDelete.mockReturnValue(false)
        renderApp('/trainings')

        await screen.findByRole('link', {name: 'Morning Run'})
        expect(screen.queryByRole('button', {name: 'Delete'})).not.toBeInTheDocument()
    })
})

describe('unknown training', () => {
    test('details of a missing id show Training not found', async () => {
        renderApp('/trainings/missing')
        expect(await screen.findByRole('heading', {name: 'Training not found'})).toBeInTheDocument()
    })
})

describe('leaving the page while a save is pending', () => {
    test('create: the response does not pull the user back from Trainers', async () => {
        const pending = deferred()
        trainingService.create.mockReturnValue(pending.promise)
        const user = userEvent.setup()
        renderApp('/trainings/new?trainer=alex.powers')

        await fillNewTraining(user)
        await user.click(screen.getByRole('button', {name: 'Create training'}))
        await openTrainersFromMenu(user)

        const created = createdTraining()
        await act(async () => {
            pending.resolve(created)
        })

        expect(location()).toBe('/trainers')
        expect(screen.getByRole('heading', {name: 'Your Trainers'})).toBeInTheDocument()

        await user.click(mainNavigation().getByRole('link', {name: 'Trainings'}))
        expect(screen.getByText('Training «Leg Day» was created.')).toBeInTheDocument()
        expect(screen.getByRole('link', {name: 'Leg Day'})).toBeInTheDocument()
    })

    test('edit: the response does not pull the user back from Trainers', async () => {
        const pending = deferred()
        trainingService.update.mockReturnValue(pending.promise)
        const user = userEvent.setup()
        renderApp('/trainings/t1/edit')

        const name = await screen.findByRole('textbox', {name: 'Name'})
        await user.clear(name)
        await user.type(name, 'Morning Run Plus')
        await user.click(screen.getByRole('button', {name: 'Save name'}))
        await openTrainersFromMenu(user)

        await act(async () => {
            pending.resolve({...details.t1, name: 'Morning Run Plus'})
        })

        expect(location()).toBe('/trainers')
    })

    test('details delete: the response does not pull the user back from Trainers', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true)
        const pending = deferred()
        trainingService.delete.mockReturnValue(pending.promise)
        const user = userEvent.setup()
        renderApp('/trainings/t1')

        await user.click(await screen.findByRole('button', {name: 'Delete'}))
        await openTrainersFromMenu(user)

        await act(async () => {
            pending.resolve(undefined)
        })

        expect(location()).toBe('/trainers')
    })
})

describe('changing the password', () => {
    async function fillPasswords(user, {oldPassword = 'password123', newPassword = 'newpassword1', confirmPassword = 'newpassword1'} = {}) {
        await user.type(await screen.findByLabelText('Current password'), oldPassword)
        await user.type(screen.getByLabelText('New password'), newPassword)
        await user.type(screen.getByLabelText('Repeat new password'), confirmPassword)
    }

    test('the profile offers the change and a valid form returns to the profile with a message', async () => {
        const user = userEvent.setup()
        renderApp('/profile')

        await user.click(await screen.findByRole('link', {name: 'Change password'}))
        expect(location()).toBe('/profile/password')

        await fillPasswords(user)
        await user.click(screen.getByRole('button', {name: 'Change password'}))

        expect(authService.changePassword).toHaveBeenCalledWith({oldPassword: 'password123', newPassword: 'newpassword1'})
        expect(await screen.findByText('Your password was changed.')).toBeInTheDocument()
        expect(location()).toBe('/profile')
    })

    test('mismatching passwords do not call the service', async () => {
        const user = userEvent.setup()
        renderApp('/profile/password')

        await fillPasswords(user, {confirmPassword: 'different-one'})
        await user.click(screen.getByRole('button', {name: 'Change password'}))

        expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
        expect(authService.changePassword).not.toHaveBeenCalled()
    })

    test('a wrong current password shows the server message and keeps the input', async () => {
        authService.changePassword.mockRejectedValue(new ServiceError('UNAUTHORIZED', 'Invalid old password'))
        const user = userEvent.setup()
        renderApp('/profile/password')

        await fillPasswords(user)
        await user.click(screen.getByRole('button', {name: 'Change password'}))

        expect(await screen.findByRole('alert')).toHaveTextContent('Invalid old password')
        expect(screen.getByLabelText('Current password')).toHaveValue('password123')
        expect(location()).toBe('/profile/password')
    })
})

describe('managing trainers', () => {
    const newTrainer = {username: 'olga.stone', firstName: 'Olga', lastName: 'Stone', specialization: fitness}

    beforeEach(() => {
        profileService.getNotAssignedTrainers.mockResolvedValue([newTrainer])
    })

    test('adding a trainer saves the full list and moves the trainer to Your Trainers', async () => {
        const pending = deferred()
        profileService.setTrainers.mockReturnValue(pending.promise)
        const user = userEvent.setup()
        renderApp('/trainers')

        await user.click(await screen.findByRole('button', {name: 'Add'}))

        expect(profileService.setTrainers).toHaveBeenCalledWith(['alex.powers', 'maria.green', 'olga.stone'])
        expect(screen.getByRole('button', {name: 'Add'})).toBeDisabled()
        screen.getAllByRole('button', {name: 'Remove'}).forEach((button) => expect(button).toBeDisabled())

        profileService.getNotAssignedTrainers.mockResolvedValue([])
        await act(async () => {
            pending.resolve([...trainers, newTrainer])
        })

        expect(await screen.findByText('@olga.stone was added to your trainers.')).toBeInTheDocument()
        expect(screen.getAllByRole('button', {name: 'Choose'})).toHaveLength(3)
        expect(screen.queryByRole('button', {name: 'Add'})).not.toBeInTheDocument()
    })

    test('removing asks for confirmation and saves the remaining list', async () => {
        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
        profileService.setTrainers.mockResolvedValue([trainers[0]])
        const user = userEvent.setup()
        renderApp('/trainers')

        const [removeSecond] = (await screen.findAllByRole('button', {name: 'Remove'})).slice(1)
        await user.click(removeSecond)
        expect(profileService.setTrainers).not.toHaveBeenCalled()

        confirm.mockReturnValue(true)
        await user.click(removeSecond)

        expect(profileService.setTrainers).toHaveBeenCalledWith(['alex.powers'])
        expect(await screen.findByText('@maria.green was removed from your trainers.')).toBeInTheDocument()
        expect(screen.getAllByRole('button', {name: 'Choose'})).toHaveLength(1)
    })

    test('the last trainer cannot be removed', async () => {
        profileService.get.mockResolvedValue({...profile, trainers: [trainers[0]]})
        renderApp('/trainers')

        expect(await screen.findByText(/last one cannot be removed/)).toBeInTheDocument()
        expect(screen.queryByRole('button', {name: 'Remove'})).not.toBeInTheDocument()
    })

    test('a failure keeps both lists and shows the reason', async () => {
        profileService.setTrainers.mockRejectedValue(new ServiceError('SERVER', 'The server could not save the trainers.'))
        const user = userEvent.setup()
        renderApp('/trainers')

        await user.click(await screen.findByRole('button', {name: 'Add'}))

        expect(await screen.findByRole('alert')).toHaveTextContent('The server could not save the trainers.')
        expect(screen.getAllByRole('button', {name: 'Choose'})).toHaveLength(2)
        expect(screen.getByRole('button', {name: 'Add'})).toBeEnabled()
    })

    test('a trainer added by a trainee without trainers can be chosen for a training', async () => {
        profileService.get.mockResolvedValue({...profile, trainers: []})
        profileService.setTrainers.mockResolvedValue([newTrainer])
        const user = userEvent.setup()
        renderApp('/trainers')

        expect(await screen.findByText('No trainers assigned yet. Add one below.')).toBeInTheDocument()
        await user.click(await screen.findByRole('button', {name: 'Add'}))
        await user.click(await screen.findByRole('button', {name: 'Choose'}))

        expect(location()).toBe('/trainings/new?trainer=olga.stone')
    })
})
