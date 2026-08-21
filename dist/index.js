const TabsButton = class extends HTMLElement {
  constructor() {
    super();
    this.activeIndex = 0;
  }
  connectedCallback() {
    this.childrenAll = Array.from(this.querySelectorAll(".item"));
    this.style.setProperty(
      "--after-width",
      `${this.childrenAll[0].offsetWidth}px`
    );
    this._tabsEvent();
  }
  _tabsEvent() {
    this.childrenAll.forEach((item, index) => {
      item.addEventListener("click", () => {
        if (index === this.activeIndex) return;
        this.style.setProperty("--after-width", `${item.offsetWidth}px`);
        this.style.setProperty("--after-left", `${item.offsetLeft}px`);
        item.classList.add("active");
        this.childrenAll[this.activeIndex].classList.remove("active");
        this.activeIndex = index;
        // 添加自定义事件，传递当前索引
        this.dispatchEvent(
          new CustomEvent("tab:changed", {
            detail: {
              index: this.activeIndex,
            },
          })
        );
      });
    });
  }
};

if (!window.customElements.get("tabs-button")) {
  window.customElements.define("tabs-button", TabsButton);
}


// 自定义弹窗模块
const weDrawer = class extends HTMLElement {
  // 使用私有字段 (#) 封装内部引用
  #closeBtn;
  #overlay;
  #body;
  #transitionDuration = 300;

  // Dom结构
  #templateContent = `
  
  <div class="we-drawer__overlay">
    <div class="we-drawer__body">
      <div class="we-drawer__close">
        <div class="close-btn">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none">
            <g clip-path="url(#clip0_9611_1756)">
              <path
                d="M20 40C31.0457 40 40 31.0457 40 20C40 8.9543 31.0457 0 20 0C8.9543 0 0 8.9543 0 20C0 31.0457 8.9543 40 20 40Z"
                fill="black" />
              <path d="M24.7148 15.2842L15.2868 24.7123" stroke="white" stroke-width="2.5" stroke-linecap="round"
                stroke-linejoin="round" />
              <path d="M15.2852 15.2856L24.7132 24.7137" stroke="white" stroke-width="2.5" stroke-linecap="round"
                stroke-linejoin="round" />
            </g>
            <defs>
              <clipPath id="clip0_9611_1756">
                <rect width="40" height="40" fill="white" />
              </clipPath>
            </defs>
          </svg>
        </div>
      </div>
      <slot class="we-drawer__slot"></slot>
    </div>
  </div>
  `;

  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: "open" });
    shadowRoot.innerHTML = this.#templateContent;

    this.#closeBtn = shadowRoot.querySelector(".close-btn");
    this.#overlay = shadowRoot.querySelector(".we-drawer__overlay");
    this.#body = shadowRoot.querySelector(".we-drawer__body");
  }

  connectedCallback() {
    this.#closeBtn.addEventListener("click", this);
    this.#overlay.addEventListener("click", this);
    document.addEventListener("keydown", this);

    if (this.getAttribute("data-show") == "true") {
      this.open();
    }
  }

  disconnectedCallback() {
    this.#closeBtn.removeEventListener("click", this);
    this.#overlay.removeEventListener("click", this);
    document.removeEventListener("keydown", this);
  }

  handleEvent(event) {
    if (event.type === "click") {
      if (event.currentTarget === this.#closeBtn) {
        this.close();
      } else if (
        event.currentTarget === this.#overlay &&
        event.target === this.#overlay
      ) {
        this.close();
      }
    } else if (event.type === "keydown" && event.key === "Escape") {
      if (this.#overlay.getAttribute("data-open") === "true") {
        this.close();
      }
    }
  }

  open() {
    this.#overlay.setAttribute("data-open", "true");
    this.setAttribute("aria-modal", "true");
    this.setAttribute("role", "dialog");
    this.#overlay.setAttribute("aria-hidden", "false");
    this.#body.focus({ preventScroll: true });
    weUtil.disableScroll();
  }

  close() {
    this.removeAttribute("aria-modal");
    this.removeAttribute("role");
    this.#overlay.setAttribute("aria-hidden", "true");
    this.#overlay.removeAttribute("data-open");
    weUtil.enableScroll();

    setTimeout(() => {
      this.#overlay.scrollTo(0, 0);
    }, this.#transitionDuration);
  }
};

if (!window.customElements.get("we-drawer")) {
  window.customElements.define("we-drawer", weDrawer);
}
