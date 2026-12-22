# frozen_string_literal: true

RSpec.describe "Local sitemap audit" do
  it "distinguishes a published nested demo from a missing file without listing private experiments" do
    Dir.mktmpdir do |directory|
      pages = Pathname(directory) / "pages"
      (pages / "passing").mkpath
      (pages / "passing/court.html").write("Court")
      (pages / "passing/draft.html").write("Draft")
      base = "https://amaaov.github.io/pages/passing"
      sitemap = Pathname(directory) / "sitemap.xml"
      sitemap.write(<<~XML)
        <urlset>
          <url><loc>#{base}/court.html</loc></url>
          <url><loc>#{base}/missing.html</loc></url>
        </urlset>
      XML
      report = Pathname(directory) / "audit.json"
      success = Bundler.with_unbundled_env do
        system(RbConfig.ruby, "scripts/audit_index.rb", "--skip-network", "--no-history",
               "--pages-dir", pages.to_s, "--sitemap", sitemap.to_s, "--json", report.to_s, out: File::NULL)
      end
      expect(success).to be(true)
      issues = JSON.parse(report.read).fetch("issues")
      expect(issues.fetch("orphan_in_sitemap")).to eq(["#{base}/missing.html"])
      expect(issues.fetch("missing_from_sitemap")).to be_empty
    end
  end
end
