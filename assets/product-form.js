class ProductForm extends HTMLElement {
    constructor() {
        super();
        this.form = this.querySelector('form');
        this.addToCartButton = this.querySelector('.add-to-cart');
        this.current_variant_id = this.getAttribute('variant-id');
        this.productHandle = this.getAttribute('product-handle');

        this.variants = JSON.parse(this.querySelector('#product-variants-json').innerText); // <- Make sure to include a script tag with id="product-variants-json" in your HTML that contains the variants data in JSON format.
        this.currentVariant = this.variants.find(variant => variant.id == this.getAttribute('variant-id'));

        console.log(this.variants);
        // console.log(this.currentVariant);
    }

    connectedCallback() {
        this.addEventListener('submit', this.handleFormSubmit.bind(this));
        this.addEventListener('input', this.updateVariant.bind(this));

        // If JavaScript is working, hide the variant select dropdown and show the radios instead
        if (this.querySelector('#main-variant-select')) this.querySelector('#main-variant-select').style.display = 'none'; 
        if (this.querySelector('.product-variant-options')) this.querySelector('.product-variant-options').style.display = 'block';
    }

    disconnectedCallback() {
        this.removeEventListener('submit', this.handleFormSubmit.bind(this));
        this.removeEventListener('input', this.updateVariant.bind(this));
    }

    // variantFromOptionValues() {
    //     const option1 = this.querySelector('select[name="option1"]')?.value || null;
    //     const option2 = this.querySelector('select[name="option2"]')?.value || null;
    //     const option3 = this.querySelector('select[name="option3"]')?.value || null;

    //     return this.variants.find(variant => 
    //         variant.option1 == option1 &&
    //         variant.option2 == option2 &&
    //         variant.option3 == option3
    //     );
    // }

    // setSelectedOptionsFromVariant() {
    //     if(this.currentVariant) {
    //         if(this.querySelector('select[name="option1"]') && this.currentVariant.option1) this.querySelector('select[name="option1"]').value = this.currentVariant.option1;
    //         if(this.querySelector('select[name="option2"]') && this.currentVariant.option2) this.querySelector('select[name="option2"]').value = this.currentVariant.option2;
    //         if(this.querySelector('select[name="option3"]') && this.currentVariant.option3) this.querySelector('select[name="option3"]').value = this.currentVariant.option3;
    //     }
    // }

    // updateVariant() {
    //     this.currentVariant = this.variants.find(variant => variant.id == this.querySelector('[name="id"]:checked').value);

    //     // 1. Update history state
    //     window.history.replaceState({}, '', `/products/${this.productHandle}?variant=${this.currentVariant.id}`);

    //     // 2. Update image
    //     document.querySelector('.product-image').src = this.currentVariant.featured_image.src+'&width=400';

    //     // 3. Update price
    //     document.querySelector('.product-price').innerText = Shopify.formatMoney(this.currentVariant.price);

    //     // 4. Update button state
    //     const inputButton = this.querySelector('button[type="submit"]');
    //     if(!this.currentVariant.available) {
    //         inputButton.setAttribute('disabled', '');
    //         inputButton.value = 'SOLD OUT';
    //     } else {
    //         if(inputButton.hasAttribute('disabled')) inputButton.removeAttribute('disabled');
    //         inputButton.value = 'Add to cart';
    //     }
    // }

    updateVariant() {

    // Detect selected variant from radio OR select
    const radio = this.querySelector('[name="id"]:checked');
    const select = this.querySelector('select[name="id"]');

    let selectedVariantId = null;

    if (radio) {
        selectedVariantId = radio.value;
    } else if (select) {
        selectedVariantId = select.value;
    } else {
        console.warn("No variant selector found");
        return;
    }

    this.currentVariant = this.variants.find(v => v.id == selectedVariantId);

    if (!this.currentVariant) {
        console.warn("Variant not found for ID:", selectedVariantId);
        return;
    }

    // 1. Update URL
    window.history.replaceState({}, '', `/products/${this.productHandle}?variant=${this.currentVariant.id}`);

    // 2. Update image
    const imgTag = document.querySelector('.product-image img');
    if (imgTag && this.currentVariant.featured_image) {
        imgTag.src = this.currentVariant.featured_image.src + '&width=400';
    }

    // 3. Update price
    const priceTag = document.querySelector('.product-price');
    if (priceTag) {
        priceTag.innerText = Shopify.formatMoney(this.currentVariant.price);
    }

    // 4. Update button
    const inputButton = this.querySelector('button[type="submit"]');
    if (inputButton) {
        if (!this.currentVariant.available) {
            inputButton.setAttribute('disabled', '');
            inputButton.innerText = 'SOLD OUT';
        } else {
            inputButton.removeAttribute('disabled');
            inputButton.innerText = 'Add to cart';
        }
    }
}


    handleFormSubmit(evt) {
        evt.preventDefault();

        let formData = new FormData(this.form);
        document.querySelector('side-cart').classList.remove('loaded');
        fetch(window.Shopify.routes.root + 'cart/add.js', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            return response.json();
        })
        .then(json_response => {
            console.log(json_response);
            if(json_response.status != 'bad_request') {
                // alert('One '+json_response.product_title+' added to the cart ✓');
                document.querySelector('side-cart').addLineItem(json_response);
            } else {
                alert('Error: '+json_response.message);
            }
        })
        .catch((error) => {
            alert('Error: '+error);
            console.error('Error:', error);
        });
    }
}

customElements.define('product-form', ProductForm);