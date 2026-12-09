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
         * `allowPush` is ON, same reasoning as kk's pilot: a session's memory is its own commits on
         * the branch, so with push off every run starts from zero history. The action guards the loop
         * it enables (push only when the run kept code or changed its conclusion; `max-cycles` bounds
         * the session).
         *
         * Budget: 120 tool calls / $3. The first run (60 steps, push off) used 62 calls and $0.0352
         * on deepseek-flash, so 120 calls stays far inside the dollar cap.
         *
         * The field is declared by `OdmdEnver` (base 0.1.18+); this class only sets it. The label is
         * the scale set in odmd-seed/gh-actions `customers/odmd-sbx.ts`.
         */
        this.agentOptIn = {
            enabled: true as const, runnerLabel: 'odmd-sbx-tp-14', allowPush: true as const,
            maxSteps: 120, maxCostUsd: 3,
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