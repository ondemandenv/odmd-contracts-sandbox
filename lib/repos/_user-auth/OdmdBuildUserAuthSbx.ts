import {
    SRC_Rev_REF,
    OdmdBuildUserAuth,
    OdmdEnverUserAuth,
    IOdmdEnver
} from "@ondemandenv.dev/contracts-lib-base";
import {OndemandContractsSandbox} from "../../OndemandContractsSandbox";
import * as path from "path";

export class OdmdEnverUserAuthSbx extends OdmdEnverUserAuth {
    readonly enverContextMD = path.resolve(__dirname, 'docs', 'SERVICE_OVERVIEW.md')
    constructor(owner: OdmdBuildUserAuthSbx, targetAWSAccountID: string, targetAWSRegion: string, targetRevision: SRC_Rev_REF) {
        super(owner, targetAWSAccountID, targetAWSRegion, targetRevision);

        /**
         * Agent opt-in on the sbx user-auth enver/branch (`odmd-sbx`). Same sbx pilot runner/budget
         * as the coffee-shop envers: tp-14 ARC scale set, 120 tool calls / $3, push ON so the
         * session's own commits carry its memory across runs.
         */
        this.agentOptIn = {
            enabled: true as const, runnerLabel: 'odmd-sbx-tp-14', allowPush: true as const,
            maxSteps: 120, maxCostUsd: 3,
        }

        // this.productsReplicaToRegions.add('us-west-1');
        // this.productsReplicaToRegions.add('us-west-2');

    }

    readonly owner: OdmdBuildUserAuthSbx;




    getRevStackNames(): Array<string> {
        const name = super.getRevStackNames()[0];
        return [name, name + '-web-hosting', name + '-web-ui'];
    }
}


export class OdmdBuildUserAuthSbx extends OdmdBuildUserAuth {
    readonly serviceContextMD = path.resolve(__dirname, 'docs', 'SERVICE_OVERVIEW.md')
    readonly serviceOverviewMD = path.resolve(__dirname, 'docs', 'SERVICE_OVERVIEW.md')

    ownerEmail?: string | undefined;

    // readonly extraIamStatements: PolicyStatement[];


    protected initializeEnvers(): void {
        this._envers = [
            new OdmdEnverUserAuthSbx(this, this.contracts.accounts.workspace0, 'us-east-1',
                new SRC_Rev_REF('b', 'odmd-sbx')),
        ] as OdmdEnverUserAuthSbx[]
    }

    get contracts() {
        return this.node.scope as OndemandContractsSandbox;
    }


}