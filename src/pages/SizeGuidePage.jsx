import { Link } from 'react-router-dom';
import './InfoPages.css';

const SizeGuidePage = () => {
  return (
    <section className="info-page">
      <div className="container-wide">
        <div className="info-page__breadcrumb text-muted">
          <Link to="/" className="interactive">Home</Link><span className="info-page__sep">→</span><span>Size Guide</span>
        </div>
        <h1 className="info-page__title font-wide text-uppercase">SIZE GUIDE</h1>
        <p className="info-page__intro text-muted">Find your perfect fit. All measurements are in centimeters. When in doubt, size up for that premium oversize look.</p>

        <div className="info-page__section">
          <h2 className="font-wide text-uppercase info-page__section-title">OVERSIZE FIT</h2>
          <p className="text-muted info-page__section-desc">Drop shoulder, relaxed body. Designed to sit loose and flow. We recommend going true to size for the intended oversize look.</p>
          <div className="size-table-wrapper">
            <table className="size-table">
              <thead>
                <tr><th className="font-body text-uppercase">Size</th><th className="font-body text-uppercase">Chest</th><th className="font-body text-uppercase">Length</th><th className="font-body text-uppercase">Shoulder</th><th className="font-body text-uppercase">Sleeve</th></tr>
              </thead>
              <tbody>
                <tr><td>S</td><td>112</td><td>70</td><td>58</td><td>23</td></tr>
                <tr><td>M</td><td>117</td><td>72</td><td>60</td><td>24</td></tr>
                <tr><td>L</td><td>122</td><td>74</td><td>62</td><td>25</td></tr>
                <tr><td>XL</td><td>127</td><td>76</td><td>64</td><td>26</td></tr>
                <tr><td>XXL</td><td>132</td><td>78</td><td>66</td><td>27</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="info-page__section">
          <h2 className="font-wide text-uppercase info-page__section-title">REGULAR FIT</h2>
          <p className="text-muted info-page__section-desc">Classic proportions with a modern cut. True to size for a clean, tailored silhouette.</p>
          <div className="size-table-wrapper">
            <table className="size-table">
              <thead>
                <tr><th className="font-body text-uppercase">Size</th><th className="font-body text-uppercase">Chest</th><th className="font-body text-uppercase">Length</th><th className="font-body text-uppercase">Shoulder</th><th className="font-body text-uppercase">Sleeve</th></tr>
              </thead>
              <tbody>
                <tr><td>S</td><td>96</td><td>68</td><td>44</td><td>20</td></tr>
                <tr><td>M</td><td>101</td><td>70</td><td>46</td><td>21</td></tr>
                <tr><td>L</td><td>106</td><td>72</td><td>48</td><td>22</td></tr>
                <tr><td>XL</td><td>111</td><td>74</td><td>50</td><td>23</td></tr>
                <tr><td>XXL</td><td>116</td><td>76</td><td>52</td><td>24</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="info-page__section">
          <h2 className="font-wide text-uppercase info-page__section-title">HOW TO MEASURE</h2>
          <div className="measure-grid">
            <div className="measure-card glassmorphism">
              <span className="measure-card__icon">📏</span>
              <h3 className="font-body text-uppercase">Chest</h3>
              <p className="text-muted">Measure around the fullest part of your chest, keeping the tape level under your arms.</p>
            </div>
            <div className="measure-card glassmorphism">
              <span className="measure-card__icon">📐</span>
              <h3 className="font-body text-uppercase">Length</h3>
              <p className="text-muted">Measure from the highest point of the shoulder to the bottom hem of the garment.</p>
            </div>
            <div className="measure-card glassmorphism">
              <span className="measure-card__icon">👕</span>
              <h3 className="font-body text-uppercase">Shoulder</h3>
              <p className="text-muted">Measure from one shoulder seam to the other, across the back of the garment.</p>
            </div>
            <div className="measure-card glassmorphism">
              <span className="measure-card__icon">💪</span>
              <h3 className="font-body text-uppercase">Sleeve</h3>
              <p className="text-muted">Measure from the shoulder seam down to the end of the sleeve.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SizeGuidePage;
