// Front Vue : installation, build de production, archive à déployer.
pipeline {
    agent any

    options {
        timeout(time: 30, unit: 'MINUTES')
        disableConcurrentBuilds()
    }

    environment {
        PROXY = 'http://proxy-web.univ-fcomte.fr:3128'
    }

    stages {
        stage('Préparation') {
            steps {
                withEnv(["http_proxy=${env.PROXY}", "https_proxy=${env.PROXY}"]) {
                    sh 'python3 ci/outils.py node'
                    sh 'PATH="$WORKSPACE/.outils/node/bin:$PATH" npm ci --no-audit --no-fund'
                }
            }
        }
        stage('Compilation') {
            steps {
                sh 'PATH="$WORKSPACE/.outils/node/bin:$PATH" npm run build'
            }
        }
        stage('Tests') {
            steps {
                // pas encore de tests unitaires : on vérifie que le build a produit un site complet
                sh 'test -s dist/index.html && ls dist/assets/*.js dist/assets/*.css'
            }
        }
        stage('Livrable') {
            steps {
                sh 'rm -rf livraison && mkdir livraison && tar czf livraison/front.tgz -C dist .'
                archiveArtifacts artifacts: 'livraison/*', fingerprint: true
            }
        }
    }

    post {
        // nettoyage : toujours exécuté en dernier, même si le build échoue
        cleanup {
            // garde .outils (outils téléchargés) pour ne pas tout retélécharger au prochain build
            sh 'git clean -ffdxq -e .outils'
        }
    }
}
