import { useState } from "react";
import { SquareButton } from "../../../shared/components/SquareButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { useAudioSettings } from "../hooks/useAudioSettings";
import { updateAudioSettings } from "../lib/audioSettings";
import { VolumeSlider } from "./VolumeSlider";
import "../audio.css";

// Sound controls in the top corner: mute, and a panel with one volume per kind of sound.
export function AudioControls() {
  const { t } = useTranslation();
  const { settings } = useAudioSettings();
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  return (
    <div className="nf-audio">
      <div className="nf-audio__buttons">
        <SquareButton
          icon={settings.isMuted ? "muted" : "sound"}
          label={settings.isMuted ? t("soundOn") : t("soundOff")}
          onClick={() => updateAudioSettings({ isMuted: !settings.isMuted })}
        />
        <SquareButton
          icon="sliders"
          label={t("soundSettings")}
          variant="alt"
          onClick={() => setIsPanelOpen(!isPanelOpen)}
        />
      </div>
      {isPanelOpen && (
        <div className="nf-audio__panel nf-pop-in">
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
      )}
    </div>
  );
}
