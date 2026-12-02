import { AVATAR_IDS, type AvatarId } from "@ft/contracts";

const names: Record<AvatarId, string> = {
  panda: "Panda", fox: "Fox", bluePanda: "Blue panda", frog: "Frog",
  monkey: "Monkey", pigeon: "Pigeon", pinkPanda: "Pink panda",
};

export function Avatar({ id }: { id: AvatarId }) {
  return <img className="avatar" src={`/avatars/${id}.webp`} alt={names[id]} width={36} height={36} />;
}

export function AvatarSelector({ value, disabled, onChange }: {
  value: AvatarId; disabled: boolean; onChange(id: AvatarId): void;
}) {
  // Keep keyboard focus on the selected radio while its change is saving.
  return <fieldset aria-disabled={disabled}>
    <legend>Choose an avatar</legend>
    <div className="avatar-options">
      {AVATAR_IDS.map(id => <label key={id} title={names[id]}>
        <input type="radio" name="avatarId" value={id} checked={value === id}
          onChange={() => { if (!disabled) onChange(id); }} />
        <Avatar id={id} />
      </label>)}
    </div>
  </fieldset>;
}
