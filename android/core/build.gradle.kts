plugins {
    alias(libs.plugins.android.library)
}

android {
    namespace = "org.example.dillaride.core"
    compileSdk {
        version = release(37) {
            minorApiLevel = 2
        }
    }

    defaultConfig {
        minSdk = 26
    }
}
