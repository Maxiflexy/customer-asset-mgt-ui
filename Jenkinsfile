pipeline {
    agent any

    environment {
        FILE_NAME = "camp-customer-web"
        DEPLOY_PATH = '/var/www/html'
        APP_PATH = "${DEPLOY_PATH}/${FILE_NAME}/browser"
    }

    tools {
        nodejs 'nvm-24'
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '5'))
        timeout(time: 30, unit: 'MINUTES')
        skipStagesAfterUnstable()
    }

    stages {
        stage('Environment Setup') {
            steps {
                script {
                    // Set environment-specific variables based on branch
                    if (env.BRANCH_NAME == 'develop') {
                        env.ENVIRONMENT = 'develop'
                        env.USER = 'ubuntu'
                        env.TARGET_SERVER = '10.0.0.59'
                        env.SSH_CREDENTIALS_ID = 'lucid-dev-server-key'
                        env.BUILD_COMMAND = 'npm run build'
                        env.SLACK_CHANNEL = '#team-infrastructure-and-devops'
                        env.NODE_VERSION = '20.19'
                        env.PM2_APP_NAME = 'camp-customer-web'
                    } else {
                        error("Deployment not configured for branch: ${env.BRANCH_NAME}")
                    }

                    echo "🌍 Environment: ${env.ENVIRONMENT}"
                    echo "🎯 Target Server: ${env.TARGET_SERVER}"
                    echo "🔨 Build Command: ${env.BUILD_COMMAND}"
                }
            }
        }

        stage('Checkout') {
            steps {
                script {
                    echo "Deploying from branch: ${env.BRANCH_NAME}"
                    checkout scm
                }
            }
        }

        stage('Build') {
            steps {
                script {
                    def nodeHome = tool name: 'nvm-24', type: 'jenkins.plugins.nodejs.tools.NodeJSInstallation'
                    env.PATH = "${nodeHome}/bin:${env.PATH}"

                    echo "Building UI application for ${env.ENVIRONMENT}..."
                    dir('frontend') {
                        sh """
                            echo "HOME=\$HOME"
                            echo "Loading NVM and activating Node v${env.NODE_VERSION}..."

                            export NVM_DIR="\$HOME/.nvm"
                            [ -s "\$NVM_DIR/nvm.sh" ] && . "\$NVM_DIR/nvm.sh"

                            nvm install ${env.NODE_VERSION}
                            nvm use ${env.NODE_VERSION}

                            echo \$PATH
                            which node
                            which npm
                            echo "Node version:"
                            node --version
                            echo "NPM version:"
                            npm --version

                            npm i
                            
                            echo "Building for ${env.ENVIRONMENT}..."
                            ${env.BUILD_COMMAND}
                        """

                        sh """
                            echo "✅ Build successful for ${env.ENVIRONMENT}!"
                            echo "Artifact contents:"
                            ls -lh dist
                        """

                        sh """
                            echo "Verifying artifact structure before deployment:"
                            ls -la dist/frontend/
                            echo "Files to be deployed:"
                            find frontend-ui/dist/frontend -name "*.html" -o -name "*.js" -o -name "*.css" | head -10
                        """
                    }
                }
            }
            post {
                success {
                    echo "🎉 ${env.ENVIRONMENT} build succeeded! Artifacts archived."
                }
                failure {
                    echo "❌ ${env.ENVIRONMENT} build failed! Check logs."
                }
            }
        }

        stage('Pre-deployment Checks') {
            steps {
                withCredentials([sshUserPrivateKey(credentialsId: "${env.SSH_CREDENTIALS_ID}", keyFileVariable: 'SSH_KEY')]) {
                    script {
                        echo "🔍 Running pre-deployment checks for ${env.ENVIRONMENT}..."
                        def server = env.TARGET_SERVER

                        sh """
                            echo "Checking connectivity to ${server} (${env.ENVIRONMENT})..."
                            ssh -o ConnectTimeout=10 -o BatchMode=yes -i \${SSH_KEY} ${env.USER}@${server} 'echo "✅ Connected to ${server} (${env.ENVIRONMENT})"'
                        """

                        sh """
                            echo "Checking disk space on ${server} (${env.ENVIRONMENT})..."
                            ssh -o StrictHostKeyChecking=no -i \${SSH_KEY} ${env.USER}@${server} 'df -h "${env.DEPLOY_PATH}"'
                        """
                    }
                }
            }
        }

        stage('Deploy') {
            steps {
                withCredentials([sshUserPrivateKey(credentialsId: "${env.SSH_CREDENTIALS_ID}", keyFileVariable: 'SSH_KEY')]) {
                    script {
                        echo "🚀 Starting deployment process to ${env.ENVIRONMENT}..."
                        def server = env.TARGET_SERVER

                        echo "📡 Deploying to ${server} (${env.ENVIRONMENT})..."

                        sh """
                            echo "💾 Creating backup on ${server} (${env.ENVIRONMENT})..."
                            ssh -o StrictHostKeyChecking=no -i \${SSH_KEY} ${env.USER}@${server} "
                                cd ${env.DEPLOY_PATH}
                                if [ -d ${env.FILE_NAME} ]; then
                                    sudo cp -r ${FILE_NAME} ${FILE_NAME}-\$(date +%Y%m%d-%H%M%S)-${ENVIRONMENT}-bk
                                    sudo rm -rf ${FILE_NAME}/*
                                fi
                                sudo mkdir -p ${FILE_NAME}
                                sudo chown -R ${env.USER}:${env.USER} ${env.FILE_NAME}
                            "
                        """



                        sh """
                            echo "📦 Copying new files to ${server} (${env.ENVIRONMENT})..."
                            scp -o StrictHostKeyChecking=no -i \${SSH_KEY} -r frontend/dist/frontend/* ${env.USER}@${server}:${env.DEPLOY_PATH}/${env.FILE_NAME}/
                            echo "✅ Files copied to ${server} (${env.ENVIRONMENT})"
                        """

                        sh """
                            echo "▶️ Restarting ${env.PM2_APP_NAME} on ${server} (${env.ENVIRONMENT})..."
                            ssh -i "\${SSH_KEY}" -o StrictHostKeyChecking=no "${env.USER}@${server}" '
                                export NVM_DIR="\$HOME/.nvm"
                                [ -s "\$NVM_DIR/nvm.sh" ] && . "\$NVM_DIR/nvm.sh"
                                nvm install ${env.NODE_VERSION}
                                nvm use ${env.NODE_VERSION}
                                if pm2 describe ${env.PM2_APP_NAME} > /dev/null; then
                                    pm2 restart ${env.PM2_APP_NAME}
                                else
                                    pm2 serve ${APP_PATH} 7002 --name ${env.PM2_APP_NAME} --spa
                                fi
                            '
                        """

                        echo "🎉 Deployment completed successfully to ${env.ENVIRONMENT}!"
                    }
                }
            }
        }

        stage('Cleanup') {
            steps {
                withCredentials([sshUserPrivateKey(credentialsId: "${env.SSH_CREDENTIALS_ID}", keyFileVariable: 'SSH_KEY')]) {
                    script {
                        echo "🧹 Performing cleanup tasks on ${env.ENVIRONMENT}..."
                        def server = env.TARGET_SERVER

                        sh """
                            ssh -o StrictHostKeyChecking=no -i \${SSH_KEY} ${env.USER}@${server} "
                                cd ${env.DEPLOY_PATH}
                                echo 'Cleaning up old backups on ${server} (${env.ENVIRONMENT})...'
                                ls -t ${env.FILE_NAME}-*-${env.ENVIRONMENT}-bk 2>/dev/null | tail -n +6 | xargs -r rm -rf
                                echo 'Backup cleanup completed on ${server} (${env.ENVIRONMENT})'
                            "
                        """
                    }
                }
            }
        }
    }

    post {
        always {
            cleanWs()
        }
        success {
            slackSend(
                    channel: "${env.SLACK_CHANNEL}",
                    color: 'good',
                    message: "✅ SUCCESS: ${env.ENVIRONMENT.toUpperCase()} deployment of ${env.JOB_NAME} #${env.BUILD_NUMBER}\n${env.BUILD_URL}"
            )
        }
        failure {
            slackSend(
                    channel: "${env.SLACK_CHANNEL}",
                    color: 'danger',
                    message: "❌ FAILURE: ${env.ENVIRONMENT.toUpperCase()} deployment of ${env.JOB_NAME} #${env.BUILD_NUMBER}\n${env.BUILD_URL}"
            )
        }
        unstable {
            slackSend(
                    channel: "${env.SLACK_CHANNEL}",
                    color: 'warning',
                    message: "⚠️ UNSTABLE: ${env.ENVIRONMENT.toUpperCase()} deployment of ${env.JOB_NAME} #${env.BUILD_NUMBER}\n${env.BUILD_URL}"
            )
        }
    }
}
