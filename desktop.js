
/* =========================================
   MUTTXP // WINDOW MANAGER
   ========================================= */

(() => {

    const desktop = document.getElementById("desktop-launcher");

    const mediaWindow = document.getElementById("media-window");
    const movieWindow = document.getElementById("movie-window");

    const startup = document.getElementById("startup-screen");
    const logon = document.getElementById("logon-screen");
    const loginButton = document.getElementById("logon-button");

    const footer = document.getElementById("links");

    const audio = document.getElementById("audio");
    const video = document.getElementById("movie-video");

    const movieLibrary = document.getElementById("movie-library");
    const moviePlayback = document.getElementById("movie-playback");
    const movieGrid = document.getElementById("movie-grid");

    let currentApp = null;

    /* =====================================
       MUSIC VIDEO CATALOG
       ===================================== */

    const movies = [

        {
            title: "intx hiraeth.",
            year: "2025",
            thumbnail: "",
            src: "videos/into%20hiraeth%20visual.mp4",
            description: "xfficial music video."
        },
       
        {
            title: "hirxyuki.",
            year: "2025",
            thumbnail: "",
            src: "videos/hiroyuki%20visual.mp4",
            description: "xfficial music video."
        },

        {
            title: "xne chance.",
            year: "2025",
            thumbnail: "",
            src: "videos/one%20chance%20lyric%20vis.mp4",
            description: "xfficial music video."
        }

    ];

    /* =====================================
       VIDEO LIBRARY
       ===================================== */
   /* AUTOMATIC VIDEO THUMBNAILS */
   
   function generateThumbnail(src, target) {
   
       const preview = document.createElement("video");
   
       preview.preload = "metadata";
       preview.muted = true;
       preview.playsInline = true;
   
       preview.addEventListener("loadedmetadata", () => {
   
           const duration = preview.duration;
   
           if (!Number.isFinite(duration) || duration <= 0) return;
   
           const randomTime = duration * (
               0.15 + Math.random() * 0.70
           );
   
           preview.currentTime = randomTime;
   
       }, { once: true });
   
       preview.addEventListener("seeked", () => {
   
           const canvas = document.createElement("canvas");
   
           canvas.width = 480;
           canvas.height = 270;
   
           const ctx = canvas.getContext("2d");
   
           try {
               ctx.drawImage(preview, 0, 0, 480, 270);
               target.src = canvas.toDataURL("image/jpeg", 0.85);
           } catch (error) {
               console.warn("Thumbnail generation failed:", error);
           } finally {
               preview.removeAttribute("src");
               preview.load();
           }
   
       }, { once: true });
   
       preview.src = src;
   
   }
   
   function renderMovies() {

        movieGrid.replaceChildren();

        movies.forEach(movie => {

            const card = document.createElement("button");

            card.type = "button";
            card.className = "movie-card";

            const thumbnail = document.createElement("img");
            
            thumbnail.className = "movie-thumbnail";
            thumbnail.alt = "";
            
            if (movie.thumbnail) {
                thumbnail.src = movie.thumbnail;
            } else {
                generateThumbnail(movie.src, thumbnail);
            }

            const title = document.createElement("span");
            title.className = "movie-card-title";
            title.textContent = movie.title;

            const year = document.createElement("span");
            year.className = "movie-card-year";
            year.textContent = movie.year;

            card.append(thumbnail, title, year);

            card.addEventListener("click", () => {
                playMovie(movie);
            });

            movieGrid.appendChild(card);

        });

    }

    /* =====================================
       VIDEO PLAYBACK
       ===================================== */

    function playMovie(movie) {

        audio.pause();
        video.pause();

        document.getElementById("movie-title")
            .textContent = movie.title;

        document.getElementById("movie-description")
            .textContent = movie.description || "";

        video.src = movie.src;

        movieLibrary.hidden = true;
        moviePlayback.hidden = false;

        video.load();

        video.play().catch(() => {
            // The user can press the native play button.
        });

    }

    function returnToMovieLibrary() {

        video.pause();

        video.removeAttribute("src");
        video.load();

        moviePlayback.hidden = true;
        movieLibrary.hidden = false;

    }

    /* =====================================
       APPLICATION MANAGEMENT
       ===================================== */

    function closeApplications() {

        audio.pause();

        returnToMovieLibrary();

        mediaWindow.hidden = true;
        movieWindow.hidden = true;

        mediaWindow.classList.remove("app-opening");
        movieWindow.classList.remove("app-opening");

        if (footer) footer.hidden = true;

        currentApp = null;

    }

    function showDesktop() {

        closeApplications();

        desktop.hidden = false;

        document.getElementById("open-media")
            .focus({ preventScroll: true });

    }

    function openApplication(app) {

        closeApplications();

        desktop.hidden = true;

        const selectedWindow =
            app === "media" ? mediaWindow : movieWindow;

        selectedWindow.hidden = false;

        selectedWindow.classList.add("app-opening");

        if (footer) {
            footer.hidden = app !== "media";
        }

        currentApp = app;

        window.scrollTo(0, 0);

    }

    /* Desktop shortcuts */

    document.getElementById("open-media")
        .addEventListener("click", () => {
            openApplication("media");
        });

    document.getElementById("open-movie")
        .addEventListener("click", () => {
            openApplication("movie");
        });

   /* Animated window closing */
   
   let isClosing = false;
   
   function closeAnimated(appWindow) {
   
       if (isClosing || appWindow.hidden) return;
   
       isClosing = true;
   
       audio.pause();
       video.pause();
   
       appWindow.classList.remove("app-opening");
       appWindow.classList.add("app-closing");
   
       const reducedMotion = window.matchMedia(
           "(prefers-reduced-motion: reduce)"
       ).matches;
   
       setTimeout(() => {
   
           appWindow.classList.remove("app-closing");
   
           showDesktop();
   
           isClosing = false;
   
       }, reducedMotion ? 0 : 300);
   
   }
   
   /* Window close buttons */
   
   document.getElementById("close-media")
       .addEventListener("click", () => {
           closeAnimated(mediaWindow);
       });
   
   document.getElementById("close-movie")
       .addEventListener("click", () => {
           closeAnimated(movieWindow);
       });
   
   document.getElementById("movie-back")
       .addEventListener("click", returnToMovieLibrary);
   
    /* Extra playback protection */

    video.addEventListener("play", () => {
        audio.pause();
    });

    audio.addEventListener("play", () => {
        video.pause();

        if (currentApp !== "media") {
            audio.pause();
        }
    });

    /* =====================================
       STARTUP + LOGON SEQUENCE
       ===================================== */

    closeApplications();

    desktop.hidden = true;

    document.body.classList.remove(
        "muttxp-locked",
        "muttxp-unlocked"
    );


if (startup && logon && loginButton) {

    /* Start cinematic boot animation */

    startup.classList.add("boot-playing");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* Start the soundtrack */

       if (!reducedMotion) {
           window.MUTTXPBootAudio?.start();
       }
   
       /* Hold the final logo before transitioning */
   
       setTimeout(() => {
   
           logon.hidden = false;
   
           /* Fade music and visuals simultaneously */
   
           window.MUTTXPBootAudio?.fadeOut();
   
           startup.classList.add("startup-exit");
   
           setTimeout(() => {
   
               startup.remove();
               loginButton.focus();
   
           }, 650);
   
       }, reducedMotion ? 1500 : 7350);


        loginButton.addEventListener("click", () => {

            loginButton.disabled = true;

            showDesktop();

            logon.classList.add("logon-exit");

            setTimeout(() => {
                logon.remove();
            }, 750);

        });

    } else {

        if (startup) startup.remove();
        if (logon) logon.remove();

        showDesktop();

    }

    renderMovies();

})();
