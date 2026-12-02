import { AVATAR_IDS, type AvatarId } from "@ft/contracts";

const names: Record<AvatarId, string> = {
  panda: "Panda", fox: "Fox", bluePanda: "Blue panda", frog: "Frog",
  monkey: "Monkey", pigeon: "Pigeon", pinkPanda: "Pink panda",
};

type AvatarProps = {
  id: AvatarId;
  size?: number;
  className?: string;
};

export function Avatar({
  id,
  size = 36,
  className = "",
}: AvatarProps) {
  return (
    <img
      className={`avatar ${className}`}
      src={`/avatars/${id}.webp`}
      alt={names[id]}
      width={size}
      height={size}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        minWidth:  `${size}px`,
        minHeight:  `${size}px`,
        objectFit: "contain",
      }}
    />
  );
}

export function AvatarSelector({ value, disabled, onChange }: {
  value: AvatarId;
  disabled: boolean;
  onChange(id: AvatarId): void;
}) {
  return (
    <fieldset aria-disabled={disabled}>
      <legend>Choose an avatar</legend>
      <div className="avatar-options">
        {AVATAR_IDS.map(id => (
          <label key={id} title={names[id]}>
            <input
              type="radio"
              name="avatarId"
              value={id}
              checked={value === id}
              onChange={() => {
                if (!disabled) onChange(id);
              }}
            />
            <Avatar id={id} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
