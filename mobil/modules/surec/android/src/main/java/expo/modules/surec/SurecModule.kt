package expo.modules.surec

import android.os.Process
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Deneme paneli: uygulamanın kendi sürecini anında sonlandırır. */
class SurecModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("Surec")

    Function("sonlandir") {
      Process.killProcess(Process.myPid())
    }
  }
}
