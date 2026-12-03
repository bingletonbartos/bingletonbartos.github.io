import * as React from "react"

/**
 * A plain <img> that keeps the props the pages already use:
 * `fittingType="fill"` (default) crops to the box with object-cover, anchored at the optional
 * focal point (`focalPointX` / `focalPointY`, 0–1); `fittingType="fit"` letterboxes with object-contain.
 * Everything else (className, alt, loading, ...) goes straight to the <img>.
 */
const Image = React.forwardRef(
  (
    {
      src,
      fittingType = "fill",
      focalPointX,
      focalPointY,
      // accepted for compatibility with the old component; not needed for a plain <img>
      originWidth: _originWidth,
      originHeight: _originHeight,
      quality: _quality,
      alt = "",
      style,
      ...props
    },
    ref
  ) => {
    const hasFocalPoint = typeof focalPointX === "number" && typeof focalPointY === "number"
    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        decoding="async"
        onError={(e) => {
          // Missing artwork (see public/art/README.txt): hide the broken-image icon, keep the gradient behind it.
          e.currentTarget.style.visibility = "hidden"
        }}
        {...props}
        style={{
          objectFit: fittingType === "fit" ? "contain" : "cover",
          objectPosition: hasFocalPoint ? `${focalPointX * 100}% ${focalPointY * 100}%` : undefined,
          ...style,
        }}
      />
    )
  }
)
Image.displayName = "Image"

export { Image }
