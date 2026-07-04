package com.matrimonyapp.nativekit

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class MatrimonyKitPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
    if (name == MatrimonyKitModule.NAME) {
      MatrimonyKitModule(reactContext)
    } else {
      null
    }

  override fun getReactModuleInfoProvider(): ReactModuleInfoProvider =
    ReactModuleInfoProvider {
      mapOf(
        MatrimonyKitModule.NAME to
          ReactModuleInfo(
            MatrimonyKitModule.NAME,
            MatrimonyKitModule.NAME,
            false,
            false,
            false,
            true,
          ),
      )
    }
}
