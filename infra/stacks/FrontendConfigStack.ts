import * as cdk from 'aws-cdk-lib';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import type { Construct } from 'constructs';
import type { InfraConfig } from '../config/base';

interface FrontendConfigStackProps extends cdk.StackProps {
    config: InfraConfig;
    apiUrl: string;
    userPoolId: string;
    userPoolClientId: string;
}

export class FrontendConfigStack extends cdk.Stack {
    constructor(scope: Construct, id: string, props: FrontendConfigStackProps) {
        super(scope, id, props);
        const { config, apiUrl, userPoolId, userPoolClientId } = props;
        const prefix = `/${config.prefix}`;

        const params = {
            ApiUrl: apiUrl,
            CognitoUserPoolId: userPoolId,
            CognitoClientId: userPoolClientId,
            AppEnv: config.env,
        };

        Object.entries(params).forEach(([key, value]) => {
            new ssm.StringParameter(this, `Param${key}`, {
                parameterName: `${prefix}/${key}`,
                stringValue: value,
                description: `${config.prefix} ${key} — consumed by website and app builds`,
                tier: ssm.ParameterTier.STANDARD,
            });
        });

        // Exports for CI/CD to consume
        new cdk.CfnOutput(this, 'SsmPrefix', { value: prefix });
        new cdk.CfnOutput(this, 'ApiUrl', { value: apiUrl });
        new cdk.CfnOutput(this, 'UserPoolId', { value: userPoolId });
        new cdk.CfnOutput(this, 'UserPoolClientId', { value: userPoolClientId });
    }
}
