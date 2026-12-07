import type { ChangeEvent } from "react";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { useAudioSettings } from "../hooks/useAudioSettings";
import { updateAudioSettings } from "../lib/audioSettings";
import { VolumeSlider } from "./VolumeSlider";
import "../audio.css";

// The sound controls: mute everything, and one volume per kind of sound.
export function SoundSettings() {
  const { t } = useTranslation();
  const { settings } = useAudioSettings();

  function handleMute(event: ChangeEvent<HTMLInputElement>) {
    updateAudioSettings({ isMuted: event.target.checked });
  }

  return (
    <div className="nf-sound">
      <label className="nf-check">
        <input type="checkbox" checked={settings.isMuted} onChange={handleMute} />
        <OutlinedText size="md">{t("soundOff")}</OutlinedText>
      </label>
      <div className="nf-sound__volumes">
        <VolumeSlider
          label={t("ambienceVolume")}
          value={settings.ambienceVolume}
          onChange={volume => updateAudioSettings({ ambienceVolume: volume })}
        />
        <VolumeSlider
          label={t("musicVolume")}
          value={settings.musicVolume}
          onChange={volume => updateAudioSettings({ musicVolume: volume })}
        />
        <VolumeSlider
          label={t("effectsVolume")}
          value={settings.effectsVolume}
          onChange={volume => updateAudioSettings({ effectsVolume: volume })}
        />
      </div>
    </div>
  );
}
