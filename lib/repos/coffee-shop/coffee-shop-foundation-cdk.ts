import {
    OdmdBuild,
    OdmdCrossRefProducer,
    OdmdEnverCdk,
    SRC_Rev_REF
} from "@ondemandenv.dev/contracts-lib-base";
import {OndemandContractsSandbox} from "../../OndemandContractsSandbox";
import * as path from "path"

export class EvBusSrcRefProducer extends OdmdCrossRefProducer<CoffeeShopFoundationEnver> {

    constructor(owner: CoffeeShopFoundationEnver, id: string) {
        super(owner, id, {
            children: [{pathPart: 'ev-src'}]
        });
    }

    public get source() {
        return this.children![0]!
    }
}

export class CoffeeShopFoundationEnver extends OdmdEnverCdk {
    readonly enverContextMD = path.resolve(__dirname, 'docs', 'SERVICE_OVERVIEW.md')
    constructor(owner: OdmdBuild<OdmdEnverCdk>, targetAWSAccountID: string,
                targetAWSRegion: string, targetRevision: SRC_Rev_REF) {
        super(owner, targetAWSAccountID, targetAWSRegion, targetRevision);
        /**
         * Producer-side agent opt-in (gh-actions#36): the foundation enver is the upstream producer the
         * coffeeShopOrderManager request channel asks to redeploy. With the agent step wired, the
         * incoming `request` entry is rendered in its prompt as a first-class change entry instead of
         * only triggering a blind redeploy.
         *
         * Same sbx pilot runner/budget as `CoffeeShopOrderManagerEnver` (tp-14 ARC scale set).
         */
        this.agentOptIn = {
            enabled: true as const, runnerLabel: 'odmd-sbx-tp-14', allowPush: true as const,
            maxSteps: 120, maxCostUsd: 3,
        }
        this.eventBusSrc = new EvBusSrcRefProducer(this, 'bus-src')
        this.configTableName = new EvBusSrcRefProducer(this, 'config-table')
        this.countTableName = new EvBusSrcRefProducer(this, 'count-table')
    }

    readonly eventBusSrc: EvBusSrcRefProducer;
    readonly configTableName: OdmdCrossRefProducer<CoffeeShopFoundationEnver>;
    readonly countTableName: OdmdCrossRefProducer<CoffeeShopFoundationEnver>;

}

export class CoffeeShopFoundationCdk extends OdmdBuild<OdmdEnverCdk> {
    readonly serviceContextMD = path.resolve(__dirname, 'docs', 'SERVICE_OVERVIEW.md')
    readonly serviceOverviewMD = path.resolve(__dirname, 'docs', 'SERVICE_OVERVIEW.md')
    protected _envers: Array<CoffeeShopFoundationEnver>;
    get envers(): Array<CoffeeShopFoundationEnver> {
        return this._envers;
    }

    private _theOne: CoffeeShopFoundationEnver;
    get theOne(): CoffeeShopFoundationEnver {
        return this._theOne;
    }

    ownerEmail?: string | undefined;

    constructor(scope: OndemandContractsSandbox) {
        super(scope, 'coffee-shop-foundation', scope.githubRepos.CoffeeShopFoundationCdk);
    }

    protected initializeEnvers(): void {
        this._theOne = new CoffeeShopFoundationEnver(this, this.contracts.accounts.workspace1, 'us-west-1',
            new SRC_Rev_REF('b', 'master'));
        this._envers = [this._theOne];
    }

    get contracts(): OndemandContractsSandbox {
        return super.contracts as OndemandContractsSandbox;
    }
}