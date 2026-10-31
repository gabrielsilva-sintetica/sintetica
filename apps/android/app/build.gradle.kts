import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Versão do app: uma fonte só (versao.properties), lida também por scripts/android/build-apk.mjs.
val versao = Properties().apply { file("../versao.properties").inputStream().use { load(it) } }

// Chave de assinatura: fora do Git (R5). Caminho em ~/.sintetica/android/keystore.properties
// (storeFile, storePassword, keyAlias, keyPassword); a cópia de segurança fica no cofre do painel.
val chave = Properties().apply {
    val f = File(System.getProperty("user.home"), ".sintetica/android/keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

android {
    namespace = "ai.sintetica.painel"
    compileSdk = 35

    defaultConfig {
        applicationId = "ai.sintetica.painel"
        minSdk = 26
        targetSdk = 35
        versionCode = versao.getProperty("build").toInt()
        versionName = versao.getProperty("versao")
        buildConfigField("String", "URL_DO_PAINEL", "\"${versao.getProperty("urlDoPainel")}\"")
    }

    signingConfigs {
        if (chave.getProperty("storeFile") != null) {
            create("sintetica") {
                storeFile = file(chave.getProperty("storeFile"))
                storePassword = chave.getProperty("storePassword")
                keyAlias = chave.getProperty("keyAlias")
                keyPassword = chave.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfigs.findByName("sintetica")?.let { signingConfig = it }
        }
    }

    buildFeatures { buildConfig = true }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    // Só o necessário: o app é um casco leve em volta do painel de produção.
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity:1.9.3")
    implementation("androidx.core:core-splashscreen:1.0.1")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.work:work-runtime-ktx:2.10.0")
    testImplementation("junit:junit:4.13.2")
}
