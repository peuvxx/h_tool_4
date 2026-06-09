const pieces = document.querySelectorAll(".statement-piece");
const clearBtn = document.querySelector("#clearBtn");
const printBtn = document.querySelector("#printBtn");

const stage = document.querySelector(".stage");
const statementWrap = document.querySelector(".statement-wrap");
const prevBtn = document.querySelector(".mobile-prev");
const nextBtn = document.querySelector(".mobile-next");

let currentMobileIndex = 0;
let isOverviewMode = false;

const mobileQuery = window.matchMedia("(max-width: 900px)");

/* 기존 클릭 + 입력 기능 */
pieces.forEach((piece, index) => {
  const textarea = piece.querySelector("textarea");

  piece.addEventListener("click", (event) => {
    event.stopPropagation();

    pieces.forEach((item) => {
      item.classList.remove("active");
    });

    piece.classList.add("active");

    if (mobileQuery.matches) {
      currentMobileIndex = index;
      isOverviewMode = false;
      focusMobilePiece(currentMobileIndex);
      updateMobileButtons();
    }

    if (textarea) {
      setTimeout(() => {
        textarea.focus();
      }, 120);
    }
  });

  if (textarea) {
    textarea.addEventListener("input", () => {
      if (textarea.value.trim() !== "") {
        piece.classList.add("filled");
      } else {
        piece.classList.remove("filled");
      }
    });
  }
});

/* CLEAR */
if (clearBtn) {
  clearBtn.addEventListener("click", (event) => {
    event.stopPropagation();

    const textareas = document.querySelectorAll("textarea");

    textareas.forEach((textarea) => {
      textarea.value = "";
    });

    pieces.forEach((piece) => {
      piece.classList.remove("active", "filled");
    });

    currentMobileIndex = 0;
    isOverviewMode = false;
    activateMobilePiece(currentMobileIndex);
  });
}

/* PRINT */
if (printBtn) {
  printBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    window.print();
  });
}

/* 모바일에서 특정 조각을 화면 중앙에 오게 이동 */
function focusMobilePiece(index) {
  if (!mobileQuery.matches || !statementWrap) return;

  const piece = pieces[index];
  if (!piece) return;

  const zoom = piece.classList.contains("final-piece") ? 1.02 : 1.12;

  const pieceLeft = piece.offsetLeft;
  const pieceTop = piece.offsetTop;
  const pieceWidth = piece.offsetWidth;
  const pieceHeight = piece.offsetHeight;

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const pieceCenterX = pieceLeft + pieceWidth / 2;
  const pieceCenterY = pieceTop + pieceHeight / 2;

  const panX = viewportWidth / 2 - pieceCenterX * zoom;
  const panY = viewportHeight / 2 - pieceCenterY * zoom;

  statementWrap.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoom})`;
}

/* 모바일 전체 보기 */
function showMobileOverview() {
  if (!mobileQuery.matches || !statementWrap) return;

  const boardWidth = 1200;
  const boardHeight = 960;

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const padding = 26;

  const scaleX = (viewportWidth - padding * 2) / boardWidth;
  const scaleY = (viewportHeight - padding * 2) / boardHeight;

  const overviewScale = Math.min(scaleX, scaleY);

  const panX = (viewportWidth - boardWidth * overviewScale) / 2;
  const panY = (viewportHeight - boardHeight * overviewScale) / 2;

  statementWrap.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${overviewScale})`;

  isOverviewMode = true;
}

/* 모바일 active 처리 */
function activateMobilePiece(index) {
  if (!pieces[index]) return;

  pieces.forEach((piece) => {
    piece.classList.remove("active");
  });

  pieces[index].classList.add("active");

  isOverviewMode = false;
  focusMobilePiece(index);
  updateMobileButtons();
}

/* 버튼 상태 */
function updateMobileButtons() {
  if (!prevBtn || !nextBtn) return;

  prevBtn.classList.toggle("disabled", currentMobileIndex === 0);
  nextBtn.classList.toggle("disabled", currentMobileIndex === pieces.length - 1);
}

/* 이전 */
if (prevBtn) {
  prevBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    if (!mobileQuery.matches) return;

    currentMobileIndex = Math.max(0, currentMobileIndex - 1);
    activateMobilePiece(currentMobileIndex);
  });
}

/* 다음 */
if (nextBtn) {
  nextBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    if (!mobileQuery.matches) return;

    currentMobileIndex = Math.min(pieces.length - 1, currentMobileIndex + 1);
    activateMobilePiece(currentMobileIndex);
  });
}

/* 검은 배경 터치 시 전체 보기 / 다시 클로즈업 */
if (stage) {
  stage.addEventListener("click", (event) => {
    if (!mobileQuery.matches) return;

    const clickedPiece = event.target.closest(".statement-piece");
    const clickedArrow = event.target.closest(".mobile-arrow");
    const clickedControl = event.target.closest(".control-panel");

    if (clickedPiece || clickedArrow || clickedControl) return;

    if (isOverviewMode) {
      isOverviewMode = false;
      focusMobilePiece(currentMobileIndex);
    } else {
      showMobileOverview();
    }
  });
}

/* 모바일 진입 시 첫 조각으로 */
function setupMobileView() {
  if (mobileQuery.matches) {
    if (isOverviewMode) {
      showMobileOverview();
    } else {
      activateMobilePiece(currentMobileIndex);
    }
  } else if (statementWrap) {
    statementWrap.style.transform = "";
    isOverviewMode = false;
  }
}

window.addEventListener("load", setupMobileView);

window.addEventListener("resize", () => {
  setupMobileView();
});

/* 스와이프도 가능하게 */
let touchStartX = 0;
let touchEndX = 0;

window.addEventListener("touchstart", (event) => {
  if (!mobileQuery.matches) return;
  touchStartX = event.changedTouches[0].screenX;
});

window.addEventListener("touchend", (event) => {
  if (!mobileQuery.matches) return;

  const touchedPiece = event.target.closest(".statement-piece");
  const touchedArrow = event.target.closest(".mobile-arrow");

  if (touchedPiece || touchedArrow) return;

  touchEndX = event.changedTouches[0].screenX;
  const distance = touchEndX - touchStartX;

  if (Math.abs(distance) < 50) return;

  isOverviewMode = false;

  if (distance < 0) {
    currentMobileIndex = Math.min(pieces.length - 1, currentMobileIndex + 1);
  } else {
    currentMobileIndex = Math.max(0, currentMobileIndex - 1);
  }

  activateMobilePiece(currentMobileIndex);
});