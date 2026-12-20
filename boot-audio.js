
/* =========================================
   MUTTXP // CINEMATIC STARTUP AUDIO
   ========================================= */

(() => {

    const audio = new Audio(
        "music/jake%20the%20dog%20new.wav"
    );

    audio.preload = "auto";

    const START_TIME = 8;
    const FILTER_DURATION = 4;
    const START_VOLUME = 0.5;
    const FADE_DURATION = 0.65;

    let context = null;
    let filter = null;
    let gain = null;

    let started = false;
    let finished = false;

    /* Initialize audio processing */

    function initializeAudio() {

        if (context) return;

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        context = new AudioContextClass();

        const source =
            context.createMediaElementSource(audio);

        filter = context.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 150;
        filter.Q.value = 0.5;

        gain = context.createGain();
        gain.gain.value = START_VOLUME;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(context.destination);

    }

    /* Start at 8 seconds */

    async function start() {

        if (started || finished) return;

        try {

            initializeAudio();

            audio.currentTime = START_TIME;

            await context.resume();

            if (finished) return;

            await audio.play();

            if (finished) {
                audio.pause();
                return;
            }

            started = true;

            const now = context.currentTime;

            /* Start heavily muffled */

            filter.frequency.setValueAtTime(
                150,
                now
            );

            /* Gradually reveal the full sound */

            filter.frequency.exponentialRampToValueAtTime(
                22000,
                now + FILTER_DURATION
            );

            gain.gain.setValueAtTime(
                START_VOLUME,
                now
            );

        } catch (error) {

            console.info(
                "Startup audio unavailable:",
                error
            );

        }

    }

    /* Fade out with the startup screen */

    function fadeOut() {

        finished = true;

        if (!context || !gain || !started) {
            audio.pause();
            return;
        }

        const now = context.currentTime;

        gain.gain.cancelScheduledValues(now);

        gain.gain.setValueAtTime(
            gain.gain.value,
            now
        );

        gain.gain.linearRampToValueAtTime(
            0,
            now + FADE_DURATION
        );

        setTimeout(() => {

            audio.pause();

            if (context.state !== "closed") {
                context.close();
            }

        }, FADE_DURATION * 1000);

    }

    /* Accessible from desktop.js */

    window.MUTTXPBootAudio = {
        start,
        fadeOut
    };

})();
