document.addEventListener("DOMContentLoaded", function () {

    class SidebarDrawer extends HTMLElement {

        connectedCallback() {

            this.wrapper = document.createElement("div");
            this.wrapper.className = "sidebar-drawer-wrapper";

            this.backdrop = document.createElement("div");
            this.backdrop.className = "sidebar-backdrop";

            this.drawer = document.createElement("div");
            this.drawer.className = "sidebar-drawer";

            const sideCart = this.querySelector("side-cart");
                this.drawer.appendChild(sideCart);
                this.wrapper.appendChild(this.backdrop);
                this.wrapper.appendChild(this.drawer);
                this.appendChild(this.wrapper);

            // Cart open
            const cartIcon = document.getElementById("header-cart-icon");
            if (cartIcon) {
                cartIcon.addEventListener("click", () => this.open());
            }

            // Close button
            const closeButton = this.querySelector("#close-sidebar-btn");
            if (closeButton) {
                closeButton.addEventListener("click", () => this.close());
            }

            // Backdrop click
            this.backdrop.addEventListener("click", () => this.close());
        }

        open() {
            this.classList.add("open");
        }

        close() {
            this.classList.remove("open");
        }

    }

    customElements.define("sidebar-drawer", SidebarDrawer);
});
