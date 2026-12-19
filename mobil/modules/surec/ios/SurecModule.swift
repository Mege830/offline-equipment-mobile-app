import ExpoModulesCore

/// Deneme paneli: uygulamanın kendi sürecini anında sonlandırır.
public class SurecModule: Module {
  public func definition() -> ModuleDefinition {
    Name("Surec")

    Function("sonlandir") {
      exit(0)
    }
  }
}
