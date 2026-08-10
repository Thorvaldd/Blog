using Microsoft.AspNetCore.HttpOverrides;
using Umbraco.Cms.Web.Common.PublishedModels;
using Umbraco.Community.BlockPreview.Extensions;

WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

builder.CreateUmbracoBuilder()
    .AddBackOffice()
    .AddWebsite()
    .AddComposers()
    .AddBlockPreview(options =>
    {
        options.BlockGrid = new()
        {
            Enabled = true,
            ContentTypes = [RichTextContent.ModelTypeAlias, ImageContent.ModelTypeAlias, CodeBlockContent.ModelTypeAlias],
            ViewLocations = ["/Views/Shared/ArticleComponents/{0}.cshtml"],
            Stylesheets = ["/css/app.css"],
        };

        options.BlockList = new()
        {
            Enabled = false,
        };
    })
    .Build();

builder.Services.AddRazorPages().AddRazorRuntimeCompilation();

// Configure Forwarded Headers Options.
// Caddy (the reverse proxy) terminates TLS and forwards over the Docker network,
// so the proxy is not on a loopback address. Clear the known-networks/proxies
// allow-list so X-Forwarded-Proto=https is honored — otherwise Request.Scheme
// stays "http" and OpenIddict rejects the backoffice with ID2083
// ("This server only accepts HTTPS requests").
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownNetworks.Clear();
    options.KnownProxies.Clear();
});

WebApplication app = builder.Build();

app.UseForwardedHeaders();

await app.BootUmbracoAsync();

app.UseUmbraco()
    .WithMiddleware(u =>
    {
        u.UseBackOffice();
        u.UseWebsite();
    })
    .WithEndpoints(u =>
    {
        u.UseBackOfficeEndpoints();
        u.UseWebsiteEndpoints();
    });

await app.RunAsync();
