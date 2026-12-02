import {Locator, Page} from "@playwright/test";

export class pageChallengeV{
    // Page
    readonly page: Page;
    // Fills
    readonly userFill: Locator;
    readonly passwordFill: Locator;
    // Titles
    readonly getSectionTitle: Locator;
    // Buttons
    readonly buttonLogin: Locator
    readonly buttonMyOrders: Locator;
    readonly buttonInitial: Locator;
    readonly buttonGoToPayments: Locator;
    readonly buttonBack: Locator;
    // Link
    readonly linkDetails: Locator;
    // Text
    readonly orderDetails: Locator;

    constructor(page: Page) {
        // Page
        this.page = page;
        // Fills
        this.userFill = page.getByPlaceholder('voce@exemplo.com');
        this.passwordFill = page.getByPlaceholder('Sua senha');
        // Titles
        this.getSectionTitle = page.locator('#section-title');
        // Buttons
        this.buttonLogin = page.getByRole('button', { name: 'Entrar' });
        this.buttonMyOrders = page.locator('#nav-pedidos');
        this.buttonInitial = page.locator('#nav-inicio');
        this.buttonGoToPayments = page.getByRole("button", {name: 'Ir para pagamento'});
        this.buttonBack = page.getByRole("button", {name: 'Voltar'});
        // Link
        this.linkDetails = page.locator('#order-details-link');
        // Text
        this.orderDetails = page.locator('#detalhes')
    }

    async goTo(urlSite: string) {
        await this.page.goto(urlSite)
    }

    async loginAs(user_email: string ,password: string) {
        await this.userFill.fill(user_email);
        await this.passwordFill.fill(password);
        await this.buttonLogin.click();
    }
}


