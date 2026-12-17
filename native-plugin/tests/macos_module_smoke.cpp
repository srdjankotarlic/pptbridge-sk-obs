#include <obs.h>
#include <cstdio>
#include <cstring>

int main(int argc, char **argv)
{
  if (argc != 3 || !obs_startup("en-US", nullptr, nullptr)) return 2;
  obs_module_t *module = nullptr;
  if (obs_open_module(&module, argv[1], argv[2]) != MODULE_SUCCESS ||
      !obs_init_module(module)) {
    std::fprintf(stderr, "Packaged module failed to load\n");
    obs_shutdown();
    return 1;
  }
  bool slide = false, presenter = false;
  const char *id = nullptr;
  for (size_t i = 0; obs_enum_input_types(i, &id); ++i) {
    slide |= std::strcmp(id, "pptbridge_slide_source") == 0;
    presenter |= std::strcmp(id, "pptbridge_presenter_source") == 0;
  }
  std::printf("Packaged module load and Slide/Presenter registration: %s\n",
              slide && presenter ? "PASS" : "FAIL");
  obs_shutdown();
  return slide && presenter ? 0 : 1;
}
