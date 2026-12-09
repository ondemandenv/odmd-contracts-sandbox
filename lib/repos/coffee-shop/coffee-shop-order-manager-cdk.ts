import {
    OdmdBuild,
    OdmdCrossRefConsumer,
    OdmdEnverCdk,
    SRC_Rev_REF
} from "@ondemandenv.dev/contracts-lib-base";
import {OndemandContractsSandbox} from "../../OndemandContractsSandbox";
import {CoffeeShopFoundationEnver} from "./coffee-shop-foundation-cdk";
import * as path from "path"

export class CoffeeShopOrderManagerEnver extends OdmdEnverCdk {
    readonly enverContextMD = path.resolve(__dirname, 'docs', 'ORDER_MANAGER_OVERVIEW.md')
    constructor(owner: CoffeeShopOrderManagerCdk, targetAWSAccountID: string,
                targetAWSRegion: string, targetRevision: SRC_Rev_REF) {
        super(owner, targetAWSAccountID, targetAWSRegion, targetRevision);

        /**
         * Pilot opt-in (2026-12-09): the first sbx enver on tp-14's ARC scale set.
         *
         * Why this enver: it is a deployed service with a pp-stack, so a bad pilot cannot block the
         * contracts publish — that build stays on `ubuntu-latest`, as kk's does.
         *
         * `allowPush` is OFF for the first run: the point of the pilot is placement + the model call,
         * not letting an agent commit to a public sample repo. Turn it on once a run is green.
         *
         * Budget: 60 tool calls / $3, half of kk's measured pilot budget (120 / $5).
         *
         * The field is declared by `OdmdEnver` (base 0.1.18+); this class only sets it. The label is
         * the scale set in odmd-seed/gh-actions `customers/odmd-sbx.ts`.
         */
        this.agentOptIn = {
            enabled: true as const, runnerLabel: 'odmd-sbx-tp-14', allowPush: false as const,
            maxSteps: 60, maxCostUsd: 3,
        }

        const foundationCdk = owner.contracts.coffeeShopFoundationCdk.theOne;
        this.eventBus = new OdmdCrossRefConsumer(this, 'eventBus', foundationCdk.eventBusSrc);
        this.eventSrc = new OdmdCrossRefConsumer(this, 'eventSrc', foundationCdk.eventBusSrc.source);
        this.configTableName = new OdmdCrossRefConsumer(this, 'configTableName', foundationCdk.configTableName);
        this.countTableName = new OdmdCrossRefConsumer(this, 'countTableName', foundationCdk.countTableName);
    }

    readonly eventBus: OdmdCrossRefConsumer<CoffeeShopOrderManagerEnver, CoffeeShopFoundationEnver>;
    readonly eventSrc: OdmdCrossRefConsumer<CoffeeShopOrderManagerEnver, CoffeeShopFoundationEnver>;
    readonly configTableName: OdmdCrossRefConsumer<CoffeeShopOrderManagerEnver, CoffeeShopFoundationEnver>;
    readonly countTableName: OdmdCrossRefConsumer<CoffeeShopOrderManagerEnver, CoffeeShopFoundationEnver>;

}

export class CoffeeShopOrderManagerCdk extends OdmdBuild<OdmdEnverCdk> {
    readonly serviceContextMD = path.resolve(__dirname, 'docs', 'ORDER_MANAGER_OVERVIEW.md')
    readonly serviceOverviewMD = path.resolve(__dirname, 'docs', 'ORDER_MANAGER_OVERVIEW.md')
    protected _envers: Array<CoffeeShopOrderManagerEnver>;
    get envers(): Array<CoffeeShopOrderManagerEnver> {
        return this._envers;
    }

    ownerEmail?: string | undefined;

    constructor(scope: OndemandContractsSandbox) {
        super(scope, 'coffeeShopOrderManager', scope.githubRepos.CoffeeShopOrderManagerCdk);
    }

    protected initializeEnvers(): void {
        const coffeeF = this.contracts.coffeeShopFoundationCdk.theOne;
        this._envers = [new CoffeeShopOrderManagerEnver(this, coffeeF.targetAWSAccountID, coffeeF.targetAWSRegion,
            new SRC_Rev_REF('b', 'master'))];
    }

    get contracts(): OndemandContractsSandbox {
        return super.contracts as OndemandContractsSandbox;
    }
}