using Microsoft.AspNetCore.HttpOverrides;
using Umbraco.Cms.Web.Common.PublishedModels;
using Umbraco.Community.BlockPreview.Extensions;

WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

// Resolve |DataDirectory| in connection strings (e.g. the SQLite "Data Source").
// Microsoft.Data.Sqlite expands |DataDirectory| from AppDomain data, which is not
// set by default when hosted (e.g. in the Docker container), so the token would be
// treated as a literal relative path and fail with "unable to open database file".
// Point it at <contentRoot>/umbraco/Data so it works both locally and in the container.
AppDomain.CurrentDomain.SetData(
    "DataDirectory",
    Path.Combine(builder.Environment.ContentRootPath, "umbraco", "Data"));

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

// Configure Forwarded Headers Options
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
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
