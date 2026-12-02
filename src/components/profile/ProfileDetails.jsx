export default function ProfileDetails({profile}) {
    if (profile.trainees) {
        return (
            <article className="details-card">
                <dl className="details-list">
                    <dt>Name</dt>
                    <dd>{`${profile.firstName} ${profile.lastName}`.trim() || '—'}</dd>
                    <dt>Specialization</dt>
                    <dd>{profile.specialization.name}</dd>
                    <dt>Status</dt>
                    <dd>{profile.isActive ? 'Active' : 'Inactive'}</dd>
                    <dt>Trainees</dt>
                    <dd>{profile.trainees.map((trainee) => `@${trainee.username}`).join(', ') || '—'}</dd>
                </dl>
            </article>
        )
    }

    return (
        <article className="details-card">
            <dl className="details-list">
                <dt>Name</dt>
                <dd>{`${profile.firstName} ${profile.lastName}`.trim() || '—'}</dd>
                <dt>Date of birth</dt>
                <dd>{profile.dateOfBirth || '—'}</dd>
                <dt>Address</dt>
                <dd>{profile.address || '—'}</dd>
                <dt>Status</dt>
                <dd>{profile.isActive ? 'Active' : 'Inactive'}</dd>
                <dt>Trainers</dt>
                <dd>{profile.trainers.map((trainer) => `@${trainer.username}`).join(', ') || '—'}</dd>
            </dl>
        </article>
    )
}
